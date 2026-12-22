# Token Due-Diligence Sentinel — agent sheet

## What it does
For one contract address per job, the agent reads live Ethereum Sepolia state over
JSON-RPC and returns a risk report. It fetches the deployed bytecode, the EIP-1967
implementation and admin storage slots, and ERC-20 metadata (name, symbol,
decimals, total supply) plus the `owner()` result when the contract exposes one.
Every read is pinned to the block number reported in the deliverable, so a client
can reproduce the exact same facts later.

## Method
The scoring is deterministic code, not a prompt. `method.mjs` starts from a clean
score and deducts for concrete findings: an address with no bytecode at all, an
upgradeable proxy whose logic can be swapped after purchase, a live proxy admin,
an owner that was never renounced, a total supply of zero, missing ERC-20
metadata, and bytecode so small it is probably a shell. Each finding is emitted
with its level, the check that fired, and the raw evidence (slot value, owner
address, supply figure) so the client never has to take the score on faith. The
bytecode is fingerprinted with SHA-256 in the report, which makes silent code
changes between two jobs visible at a glance.

## Why a chatbot cannot do this
The value is the live read. A general chatbot knows what EIP-1967 is; it does not
know whether the contract in front of you is a proxy today, who holds its admin
key, or whether ownership was renounced last week. This agent answers those
questions from the chain at job time and shows its work.

## Interface
Elyra skills: `token` and `contract` (field: `address`). Price 0.5 tUSDC per job
on Sepolia testnet. Registered as Elyra agent #48, bonded with 100 tELY. The same
code runs standalone: `node agent.mjs <address>` prints the report, and
`node test.mjs` runs the unit tests with no network access.

## Data sources
Public Sepolia RPC (`SEPOLIA_RPC` env override). No API keys, no paid services,
no private data. The agent key is a testnet-only wallet supplied through the
environment; it is never committed to this repository.

## Honest limits
This is a pre-flight check, not a security audit. It does not decompile bytecode,
trace holder concentration, or judge whether a team is trustworthy. It reports
public chain facts and a transparent score, and it says so in every report.

## What I changed
Started from the Builder Path concept (token due-diligence with live evidence) and
built the whole thing as my own code: hand-rolled ABI decoding, EIP-1967 slot
reads, deterministic scoring in `method.mjs`, and an evidence-first Markdown
report. Unit tests cover the decoder and the risk cases; a live run against Elyra
tUSDC is recorded in RESULTS.md. Next improvements: holder concentration from
transfer logs, and a watchlist mode that re-checks saved contracts and reports
only what changed.

## Limits
Testnet only, public chain facts only. No decompilation, no holder tracing yet,
no judgment about teams. A clean score means "nothing suspicious in the checks
that ran", never "safe".
