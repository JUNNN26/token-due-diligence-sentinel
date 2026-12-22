# Token Due-Diligence Sentinel

## What it does
For one contract address per job, the agent reads live Ethereum Sepolia state over JSON-RPC and returns a risk report. It fetches deployed bytecode, the EIP-1967 implementation and admin storage slots, ERC-20 metadata (name, symbol, decimals, total supply), and the owner() result when exposed. Every read is pinned to the block number in the deliverable, so a client can reproduce the same facts later. Elyra skills: token and contract, field address, price 0.5 tUSDC, agent #48 bonded with 100 tELY.

## Method
Scoring is deterministic code, not a prompt. method.mjs deducts for concrete findings: no bytecode, an upgradeable proxy, a live proxy admin, an owner never renounced, zero total supply, missing ERC-20 metadata, and suspiciously tiny bytecode. Each finding carries its level, the check that fired, and the raw evidence (slot value, owner address, supply figure). Bytecode is fingerprinted with SHA-256 so silent code changes between jobs are visible. A chatbot knows what EIP-1967 is; it does not know whether this contract is a proxy today or who holds its admin key. That live read is the edge.

## Data
Public Sepolia RPC only, with a SEPOLIA_RPC environment override. No API keys, no paid services, no private data. Reads are eth_getCode, eth_getStorageAt, eth_call and eth_blockNumber, decoded by hand-rolled ABI helpers in data.mjs. The agent key is a testnet-only wallet supplied through the environment and never committed to this repository. Standalone use: node agent.mjs <address> prints the report, node test.mjs runs unit tests offline.

## What I changed
Built from the Builder Path concept as original code: hand-rolled ABI decoding, EIP-1967 slot reads, deterministic scoring, and an evidence-first Markdown report. Unit tests cover the decoder and risk cases (5/5 pass). A live run against Elyra tUSDC at block 12390973 scored risk 0/100 and is recorded in RESULTS.md. Next: holder concentration from transfer logs and a watchlist mode that reports only what changed. I also fixed the ABI string decoder test fixture after the first test run caught a wrong hex constant, and I verified the report against a real contract instead of trusting the unit tests alone. The scoring weights are deliberately simple and readable in method.mjs so a reviewer can see exactly why a contract lost points, and every deduction names the evidence that caused it.

## Limits
Testnet only, public chain facts only. This is a pre-flight check, not a security audit: no decompilation, no holder tracing yet, no judgment about teams. A clean score means nothing suspicious in the checks that ran, never a guarantee of safety. It cannot see off-chain promises, locked liquidity, team wallets, or code paths that only trigger under conditions the public reads do not cover. Treat the report as the first five minutes of due diligence, the part that should never be skipped, and keep a human in the loop before real money moves.
