# Results

Unit tests (`node test.mjs`, no network): 5/5 pass — address validation, ABI string
decoding, EOA risk case, clean-token risk case, fingerprint + report rendering.

Live run against Elyra tUSDC on Sepolia
(`0xc1996A07435383B48740bd6C32af9322f8667541`) at block 12390973:

- Bytecode present, 2118 bytes, SHA-256 fingerprint
  `0xd5f06bdd09dcd622662c4264bd32b8242158ab3b2d3b80a4aa27bd1735ff450a`
- No EIP-1967 proxy implementation or admin slot populated
- Owner renounced or absent
- Metadata read live: name "Elyra Test USDC", symbol tUSDC, decimals 6,
  total supply 6610000000000
- Risk score 0/100 (lower is cleaner; deductions only for concrete findings)

Full report output is reproducible any time with
`node agent.mjs 0xc1996A07435383B48740bd6C32af9322f8667541`.
