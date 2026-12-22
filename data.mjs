import { createHash } from 'node:crypto';

export function isAddress(address) {
  return /^0x[a-fA-F0-9]{40}$/.test(address);
}

export function decodeAbiString(hex) {
  if (!hex || hex === '0x') return '';
  let clean = hex.startsWith('0x') ? hex.slice(2) : hex;
  if (clean.length < 128) {
    try {
      const buf = Buffer.from(clean, 'hex');
      return buf.toString('utf8').replace(/\0/g, '').trim();
    } catch {
      return '';
    }
  }
  try {
    const offset = parseInt(clean.slice(0, 64), 16) * 2;
    const length = parseInt(clean.slice(offset, offset + 64), 16) * 2;
    const dataHex = clean.slice(offset + 64, offset + 64 + length);
    const buf = Buffer.from(dataHex, 'hex');
    return buf.toString('utf8').replace(/\0/g, '').trim();
  } catch {
    return '';
  }
}

function decodeAbiUint(hex) {
  if (!hex || hex === '0x') return 0n;
  const clean = hex.startsWith('0x') ? hex.slice(2) : hex;
  if (clean === '') return 0n;
  try {
    return BigInt('0x' + clean);
  } catch {
    return 0n;
  }
}

function decodeAbiAddress(hex) {
  if (!hex || hex === '0x') return '0x0000000000000000000000000000000000000000';
  const clean = hex.startsWith('0x') ? hex.slice(2) : hex;
  if (clean.length < 40) return '0x0000000000000000000000000000000000000000';
  return '0x' + clean.slice(clean.length - 40).toLowerCase();
}

async function rpcCall(rpcUrl, method, params) {
  const res = await fetch(rpcUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params })
  });
  const json = await res.json();
  if (json.error) throw new Error(json.error.message || 'RPC Error');
  return json.result;
}

export async function fetchContractFacts(address, rpcUrl) {
  if (!isAddress(address)) throw new Error('Invalid Ethereum address');

  const [code, blockNumberHex, slotImplementation, slotAdmin, nameRes, symbolRes, decimalsRes, totalSupplyRes, ownerRes] = await Promise.all([
    rpcCall(rpcUrl, 'eth_getCode', [address, 'latest']),
    rpcCall(rpcUrl, 'eth_blockNumber', []),
    rpcCall(rpcUrl, 'eth_getStorageAt', [address, '0x360894a13ba1a3210667c828492db98dca3e2076cc3735a920a3ca505d382bbc', 'latest']),
    rpcCall(rpcUrl, 'eth_getStorageAt', [address, '0xb53127684a568b3173ae13b9f8a6016e243e63b6e8ee1178d6a717850b5d6103', 'latest']),
    rpcCall(rpcUrl, 'eth_call', [{ to: address, data: '0x06fdde03' }, 'latest']).catch(() => '0x'),
    rpcCall(rpcUrl, 'eth_call', [{ to: address, data: '0x95d89b41' }, 'latest']).catch(() => '0x'),
    rpcCall(rpcUrl, 'eth_call', [{ to: address, data: '0x313ce567' }, 'latest']).catch(() => '0x'),
    rpcCall(rpcUrl, 'eth_call', [{ to: address, data: '0x18160ddd' }, 'latest']).catch(() => '0x'),
    rpcCall(rpcUrl, 'eth_call', [{ to: address, data: '0x8da5cb5b' }, 'latest']).catch(() => '0x')
  ]);

  const blockNumber = parseInt(blockNumberHex, 16);
  const implementation = decodeAbiAddress(slotImplementation);
  const admin = decodeAbiAddress(slotAdmin);

  return {
    address: address.toLowerCase(),
    code,
    blockNumber,
    isProxy: implementation !== '0x0000000000000000000000000000000000000000',
    implementation: implementation !== '0x0000000000000000000000000000000000000000' ? implementation : null,
    admin: admin !== '0x0000000000000000000000000000000000000000' ? admin : null,
    name: decodeAbiString(nameRes),
    symbol: decodeAbiString(symbolRes),
    decimals: Number(decodeAbiUint(decimalsRes)),
    totalSupply: decodeAbiUint(totalSupplyRes).toString(),
    owner: ownerRes && ownerRes !== '0x' ? decodeAbiAddress(ownerRes) : null
  };
}
