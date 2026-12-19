# DoraHacks Submission Draft — Stellar Hacks: Full Orbit

Hackathon: https://dorahacks.io/hackathon/stellar-hacks-full-orbit/detail
Deadline: 29 Dec 2026 20.00 UTC (30 Dec 2026 03.00 WIB)

## Project name
OrbitPay Agent

## Tagline
An AI content agent that pays per use for script, TTS, render and upload in XLM on Stellar — under a hard budget cap, with every receipt verifiable on-chain.

## Description (paste-ready)
AI agents increasingly buy services autonomously — LLM calls, text-to-speech, video rendering, uploads — usually on a human's credit card with no per-job accountability. If the agent loops, the bill loops with it.

OrbitPay Agent is a runnable model of agent payments on Stellar, based on a real AI Shorts production pipeline. The agent owns one Stellar account with a hard daily budget cap. Each service provider (script writer, TTS, render, upload) has its own Stellar account and price list. Every job is one real Stellar payment transaction with memo `svc:<jobId>`, so every receipt is independently verifiable on Stellar Expert. When a job would exceed the budget cap, the agent refuses to pay and logs the refusal instead of silently overspending. A small dashboard shows budget usage and all receipts with explorer links.

Demo run on testnet: 5 jobs paid (2.00 XLM total), then 3 jobs refused by the budget guard. Agent account: GDSKQMBTR2T3OA5FI26BD3T5AADSLZ6IDWCTFO7NCPD672WEVPECAIO2. Example tx: 67643c43efb78e5ac0fdb58877a6744e1a6d646f9f27c93c0ef187cde28aedce (memo svc:video-01-script).

Roadmap: x402/MPP HTTP payment flows, a Soroban contract enforcing the budget cap on-chain, USDC pricing, and wiring the catalogue to live TTS/render providers.

## Tech stack
Node.js, @stellar/stellar-sdk, Horizon testnet, friendbot, vanilla JS dashboard (zero dependencies)

## Links
- GitHub repo: https://github.com/enhalesta/orbitpay-agent
- Testnet agent account: https://stellar.expert/explorer/testnet/account/GDSKQMBTR2T3OA5FI26BD3T5AADSLZ6IDWCTFO7NCPD672WEVPECAIO2
- Example tx: https://stellar.expert/explorer/testnet/tx/67643c43efb78e5ac0fdb58877a6744e1a6d646f9f27c93c0ef187cde28aedce
- Demo video: opsional — rekam layar `npm run demo` + dashboard bila sempat

## Checklist sebelum submit (butuh Juragan)
- [ ] Daftar/login DoraHacks atas nama Juragan, join hackathon Stellar Hacks: Full Orbit
- [x] Isi link repo publik di atas
- [ ] Submit sebelum 30 Des 2026 03.00 WIB
- [ ] Bila menang: verifikasi ID+selfie (Didit) + form pajak W-8BEN
