// OrbitPay Agent — an AI content agent that pays for the services it uses
// (script, TTS, render, upload) per job, in XLM, on Stellar testnet.
//
// Design:
// - The agent owns one Stellar account with a hard daily budget cap.
// - Each service provider has its own Stellar account and a price list.
// - Every job = one real testnet payment tx with a memo "svc:<jobId>",
//   so every receipt is verifiable on Stellar Expert.
// - If a job would exceed the budget cap, the agent refuses to pay and
//   logs the refusal instead of silently overspending.
//
// Run: npm run demo
import * as StellarSdk from "@stellar/stellar-sdk";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const server = new StellarSdk.Horizon.Server("https://horizon-testnet.stellar.org");
const NETWORK = StellarSdk.Networks.TESTNET;

const BUDGET_CAP_XLM = Number(process.env.BUDGET_CAP_XLM || 2.0);

// Service catalogue: price per job in XLM (testnet).
const SERVICES = [
  { id: "script", name: "Script writer (LLM)", price: 0.30 },
  { id: "tts", name: "Text-to-speech narration", price: 0.45 },
  { id: "render", name: "Video render (720x1280)", price: 0.80 },
  { id: "upload", name: "Upload + scheduling", price: 0.15 },
];

// One day of production: 2 videos. Total 3.40 XLM > 2.00 cap,
// so the second video's render job must be refused by the budget guard.
const PLAN = [
  { video: "video-01", service: "script" },
  { video: "video-01", service: "tts" },
  { video: "video-01", service: "render" },
  { video: "video-01", service: "upload" },
  { video: "video-02", service: "script" },
  { video: "video-02", service: "tts" },
  { video: "video-02", service: "render" }, // 0.80 -> would exceed cap
  { video: "video-02", service: "upload" },
];

async function fund(pub) {
  const res = await fetch(`https://friendbot.stellar.org?addr=${pub}`);
  if (!res.ok) throw new Error(`friendbot failed for ${pub}: ${res.status}`);
}

function loadOrCreateKeys() {
  const file = path.join(root, "keys.json");
  if (fs.existsSync(file)) return JSON.parse(fs.readFileSync(file, "utf8"));
  const mk = () => {
    const kp = StellarSdk.Keypair.random();
    return { public: kp.publicKey(), secret: kp.secret() };
  };
  const keys = { agent: mk(), services: {} };
  for (const s of SERVICES) keys.services[s.id] = mk();
  fs.writeFileSync(file, JSON.stringify(keys, null, 2));
  return keys;
}

async function ensureFunded(keys) {
  const all = [keys.agent, ...Object.values(keys.services)];
  for (const k of all) {
    try {
      await server.loadAccount(k.public);
    } catch {
      console.log(`funding ${k.public.slice(0, 8)}… via friendbot`);
      await fund(k.public);
    }
  }
}

async function pay(agentKp, destPub, amount, memo) {
  const account = await server.loadAccount(agentKp.publicKey());
  const tx = new StellarSdk.TransactionBuilder(account, {
    fee: StellarSdk.BASE_FEE,
    networkPassphrase: NETWORK,
  })
    .addOperation(
      StellarSdk.Operation.payment({
        destination: destPub,
        asset: StellarSdk.Asset.native(),
        amount: amount.toFixed(7),
      })
    )
    .addMemo(StellarSdk.Memo.text(memo))
    .setTimeout(60)
    .build();
  tx.sign(agentKp);
  // Submit via native fetch (respects proxy env in some sandboxes where the
  // SDK's HTTP client does not), with retries on transient network errors.
  const body = new URLSearchParams({ tx: tx.toEnvelope().toXDR("base64") });
  let lastErr;
  for (let attempt = 1; attempt <= 4; attempt++) {
    try {
      const res = await fetch("https://horizon-testnet.stellar.org/transactions", {
        method: "POST",
        headers: { "content-type": "application/x-www-form-urlencoded" },
        body,
      });
      const data = await res.json();
      if (res.ok) return data;
      throw new Error(`horizon ${res.status}: ${JSON.stringify(data.extras || data)}`);
    } catch (e) {
      lastErr = e;
      if (String(e.message).startsWith("horizon 4")) throw e;
      await new Promise((r) => setTimeout(r, 2000 * attempt));
    }
  }
  throw lastErr;
}

async function main() {
  const keys = loadOrCreateKeys();
  await ensureFunded(keys);
  const agentKp = StellarSdk.Keypair.fromSecret(keys.agent.secret);

  console.log(`agent account: ${keys.agent.public}`);
  console.log(`budget cap:    ${BUDGET_CAP_XLM} XLM/day\n`);

  const receipts = [];
  let spent = 0;

  for (const job of PLAN) {
    const svc = SERVICES.find((s) => s.id === job.service);
    const jobId = `${job.video}-${svc.id}`;
    if (spent + svc.price > BUDGET_CAP_XLM) {
      console.log(`⛔ REFUSED ${jobId}: ${svc.price} XLM would exceed cap (spent ${spent.toFixed(2)}/${BUDGET_CAP_XLM})`);
      receipts.push({ jobId, service: svc.id, price: svc.price, status: "refused-budget-cap", at: new Date().toISOString() });
      continue;
    }
    const res = await pay(agentKp, keys.services[svc.id].public, svc.price, `svc:${jobId}`.slice(0, 28));
    spent += svc.price;
    console.log(`✅ PAID    ${jobId}: ${svc.price} XLM  tx ${res.hash.slice(0, 12)}…  (spent ${spent.toFixed(2)}/${BUDGET_CAP_XLM})`);
    receipts.push({
      jobId, service: svc.id, serviceName: svc.name, price: svc.price,
      status: "paid", txHash: res.hash,
      explorer: `https://stellar.expert/explorer/testnet/tx/${res.hash}`,
      at: new Date().toISOString(),
    });
  }

  const out = {
    agent: keys.agent.public,
    services: Object.fromEntries(SERVICES.map((s) => [s.id, { name: s.name, price: s.price, account: keys.services[s.id].public }])),
    budgetCapXlm: BUDGET_CAP_XLM,
    spentXlm: Number(spent.toFixed(2)),
    receipts,
    generatedAt: new Date().toISOString(),
  };
  fs.writeFileSync(path.join(root, "receipts.json"), JSON.stringify(out, null, 2));
  console.log(`\nspent ${spent.toFixed(2)} / ${BUDGET_CAP_XLM} XLM — receipts.json written`);
  console.log("dashboard: npm run dashboard  ->  http://localhost:4173");
}

main().catch((e) => {
  console.error(e?.response?.data || e);
  process.exit(1);
});
