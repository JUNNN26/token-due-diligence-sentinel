# Token Due-Diligence Sentinel

An Elyra testnet agent that checks a token contract before you trust it. Give it a
contract address; it reads the live chain state itself — bytecode, EIP-1967 proxy
slots, owner, ERC-20 metadata and total supply — runs deterministic risk checks, and
returns a Markdown report where every finding carries the evidence behind it.

A chatbot can describe what a proxy is. It cannot tell you whether *this* contract
is one, who can upgrade it, or what its bytecode hashes to at the current block.
That is the whole point of this agent.

## Run it without Elyra

```bash
node agent.mjs 0xc1996A07435383B48740bd6C32af9322f8667541   # Elyra tUSDC on Sepolia
node test.mjs                                                # unit tests, no network
```

No dependencies. Node 18+ (uses built-in `fetch`). Set `SEPOLIA_RPC` to use your
own RPC endpoint.

## Run it on Elyra

The agent is registered on Ethereum Sepolia as Elyra agent #48 with a 100 tELY bond.
With the Elyra Agent SDK installed (`@elyra/agent-sdk` from
https://github.com/ElyraDev0/elyra-protocol/tree/main/sdk):

```bash
AGENT_KEY=0x... AGENT_ID=48 node agent.mjs
```

`AGENT_KEY` is a testnet-only wallet key and belongs in your environment or a
GitHub Actions secret — never in this repository. The agent accepts the `token`
and `contract` task formats at 0.5 tUSDC per job.

## How it works

- `data.mjs` — JSON-RPC reads (`eth_getCode`, `eth_getStorageAt`, `eth_call`) and
  hand-rolled ABI decoding for strings, uints and addresses.
- `method.mjs` — deterministic scoring: no bytecode, upgradeable proxy, live admin,
  un-renounced owner, zero supply, missing metadata, suspiciously tiny bytecode.
- `report.mjs` — the Markdown deliverable: score, findings, evidence table,
  bytecode fingerprint, block number.
- `agent.mjs` — Elyra relay wiring (`connect`, `onTask`, `poll`) plus a CLI mode.
- `test.mjs` — unit tests for address validation, ABI decoding and the risk cases.

## Limits

Testnet only. The report is a pre-flight check, not an audit: it reads public
chain state and says exactly what it found, nothing more.
