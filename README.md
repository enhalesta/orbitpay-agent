# OrbitPay Agent 🛰️

**An AI content agent that pays for the services it uses — per job, in XLM, on Stellar — under a hard budget cap, with every receipt verifiable on-chain.**

Built for **Stellar Hacks: Full Orbit** (DoraHacks, Dec 2026).

## The problem

AI agents increasingly buy services autonomously: LLM calls, TTS, rendering, uploads. Today that usually means a human's credit card on file and no per-job accountability. If the agent loops, the bill loops with it.

## What OrbitPay does

OrbitPay is a small, real, runnable model of agent payments on Stellar:

- The **agent** owns one Stellar account with a **hard daily budget cap** (default 2 XLM/day).
- Each **service provider** (script writer, TTS, video render, upload) has its own Stellar account and a price list.
- Every job the agent runs = **one real Stellar payment transaction** with memo `svc:<jobId>`, so each receipt is independently verifiable on [Stellar Expert](https://stellar.expert/explorer/testnet).
- If a job would exceed the budget cap, the agent **refuses to pay** and logs the refusal — it never silently overspends.
- A tiny **dashboard** shows budget usage and every receipt with explorer links.

This mirrors a real production pipeline (an AI Shorts factory producing videos daily), where script/TTS/render/upload are exactly the metered services an agent would pay for.

## Proof it runs (Stellar testnet)

Agent account: `GDSKQMBTR2T3OA5FI26BD3T5AADSLZ6IDWCTFO7NCPD672WEVPECAIO2`

| Job | Price | Tx |
|---|---|---|
| video-01-script | 0.30 XLM | [`67643c43…`](https://stellar.expert/explorer/testnet/tx/67643c43efb78e5ac0fdb58877a6744e1a6d646f9f27c93c0ef187cde28aedce) |
| video-01-tts | 0.45 XLM | [`b2217a2b…`](https://stellar.expert/explorer/testnet/tx/b2217a2bbfa577db1307ab48e570c885bfe5e7d761a15eebbcb80f0be53650d7) |
| video-01-render | 0.80 XLM | [`bc82855e…`](https://stellar.expert/explorer/testnet/tx/bc82855e73f08e6dc6d8bab69908650c252b6d2d9fdc2898b591f695575f8745) |
| video-01-upload | 0.15 XLM | [`5823b3cb…`](https://stellar.expert/explorer/testnet/tx/5823b3cb1e93602a049c9f4a505d68ace29d9ad54a2b2645336f43fd2fcdc3d9) |
| video-02-script | 0.30 XLM | [`7f09ec1a…`](https://stellar.expert/explorer/testnet/tx/7f09ec1a7651cf9bd1dfb5a30c71f1fb82667408cb4d46dc4df1eb126c7e3ded) |
| video-02-tts / render / upload | — | ⛔ refused: budget cap reached (2.00/2.00 XLM) |

Full machine-readable receipts: [`sample-receipts.json`](sample-receipts.json).

## Run it yourself

```bash
npm install
npm run demo        # creates+funds testnet accounts via friendbot, runs the plan, writes receipts.json
npm run dashboard   # http://localhost:4173
```

Options: `BUDGET_CAP_XLM=5 npm run demo` to change the daily cap.

Keys are generated locally into `keys.json` (git-ignored, testnet only). Delete it to start fresh.

## How it works

- `src/agent.mjs` — budget guard + payment execution via `@stellar/stellar-sdk` against Horizon testnet. Payments are native XLM with memo `svc:<jobId>`.
- `src/server.mjs` + `public/index.html` — zero-dependency receipts dashboard.
- Prices and the job plan are plain data at the top of `agent.mjs`, easy to adapt to any metered service.

## Roadmap

- **x402 / MPP**: replace direct payments with HTTP 402 payment-required flows so any API can charge the agent per request.
- **Soroban budget contract**: enforce the cap on-chain (allowance per period, per-service limits) instead of in agent code.
- **Stablecoin pricing**: price services in USDC on Stellar to avoid XLM volatility.
- **Real providers**: wire the catalogue to live TTS/render APIs.

## License

MIT
