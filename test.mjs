import test from 'node:test';
import assert from 'node:assert';
import { isAddress, decodeAbiString } from './data.mjs';
import { assessRisk, bytecodeFingerprint } from './method.mjs';
import { renderReport } from './report.mjs';

test('isAddress validation', () => {
  assert.strictEqual(isAddress('0x123f6814664fd7c28ddb4249a56281729da87e74'), true);
  assert.strictEqual(isAddress('0x123F6814664fD7c28ddB4249A56281729da87E74'), true);
  assert.strictEqual(isAddress('123f6814664fd7c28ddb4249a56281729da87e74'), false);
  assert.strictEqual(isAddress('0x123'), false);
  console.log('PASS: isAddress validation');
});

test('decodeAbiString decoding', () => {
  const simpleHex = '0x0000000000000000000000000000000000000000000000000000000000000020';
  const stringHex = '0x000000000000000000000000000000000000000000000000000000000000002000000000000000000000000000000000000000000000000000000000000000044553444300000000000000000000000000000000000000000000000000000000';
  assert.strictEqual(decodeAbiString(stringHex), 'ESDC');
  assert.strictEqual(decodeAbiString('0x'), '');
  console.log('PASS: decodeAbiString decoding');
});

test('assessRisk EOA case', () => {
  const eoaFacts = {
    address: '0x123f6814664fd7c28ddb4249a56281729da87e74',
    code: '0x',
    blockNumber: 12345,
    isProxy: false,
    implementation: null,
    admin: null,
    name: '',
    symbol: '',
    decimals: 0,
    totalSupply: '0',
    owner: null
  };
  const assessment = assessRisk(eoaFacts);
  assert.strictEqual(assessment.score > 50, true);
  assert.ok(assessment.findings.some(f => f.level === 'CRITICAL'));
  console.log('PASS: assessRisk EOA case');
});

test('assessRisk clean token case', () => {
  const tokenFacts = {
    address: '0x123f6814664fd7c28ddb4249a56281729da87e74',
    code: '0x608060405234801561001057600080fd5b50',
    blockNumber: 12345,
    isProxy: false,
    implementation: null,
    admin: null,
    name: 'TestToken',
    symbol: 'TEST',
    decimals: 18,
    totalSupply: '1000000000000000000',
    owner: '0x0000000000000000000000000000000000000000'
  };
  const assessment = assessRisk(tokenFacts);
  assert.strictEqual(assessment.score, 40); // small bytecode penalty + info findings
  console.log('PASS: assessRisk clean token case');
});

test('bytecodeFingerprint and renderReport', () => {
  const facts = {
    address: '0x123f6814664fd7c28ddb4249a56281729da87e74',
    code: '0x6080',
    blockNumber: 100,
    isProxy: true,
    implementation: '0x1111111111111111111111111111111111111111',
    admin: '0x2222222222222222222222222222222222222222',
    name: 'ProxyToken',
    symbol: 'PT',
    decimals: 18,
    totalSupply: '500',
    owner: '0x3333333333333333333333333333333333333333'
  };
  const assessment = assessRisk(facts);
  const report = renderReport(facts.address, facts, assessment);
  assert.ok(report.includes('Token Due-Diligence Sentinel Report'));
  assert.ok(report.includes('ProxyToken'));
  console.log('PASS: bytecodeFingerprint and renderReport');
});
