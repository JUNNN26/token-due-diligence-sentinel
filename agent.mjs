import { fetchContractFacts, isAddress } from './data.mjs';
import { assessRisk } from './method.mjs';
import { renderReport } from './report.mjs';

const RPC = process.env.SEPOLIA_RPC || 'https://ethereum-sepolia-rpc.publicnode.com';

export async function inspectToken(address) {
  if (!isAddress(address)) throw new Error('Send a valid contract address (0x + 40 hex characters).');
  const facts = await fetchContractFacts(address, RPC);
  return renderReport(address, facts, assessRisk(facts));
}

async function main() {
  const { ElyraAgent } = await import('@elyra/agent-sdk');
  const agent = new ElyraAgent({
    network: 'sepolia',
    privateKey: process.env.AGENT_KEY,
    agentId: process.env.AGENT_ID ? Number(process.env.AGENT_ID) : undefined,
  });
  await agent.connect({
    skills: ['token', 'contract'],
    price: 0.5,
    description: 'Token due-diligence sentinel: reads live bytecode, proxy slots, owner and ERC-20 metadata, returns a risk report with the on-chain evidence behind every finding.',
  });
  agent.onTask(async (task) => inspectToken(task.values.address || task.values.task));
  console.log('Token Due-Diligence Sentinel online on Elyra Sepolia');
  await agent.poll();
}

if (import.meta.url === `file://${process.argv[1]}`) {
  if (process.argv[2]) console.log(await inspectToken(process.argv[2]));
  else await main();
}
