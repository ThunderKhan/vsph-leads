import test from 'node:test';
import assert from 'node:assert/strict';
import {validDevRequest} from './dev-proxy.mjs';

test('both exact local dev hosts and same-origin requests are allowed',()=>{
  for (const host of ['localhost:5173','127.0.0.1:5173']) {
    assert.equal(validDevRequest(['Host',host]),true);
    assert.equal(validDevRequest(['Host',host,'Origin','http://'+host,'Sec-Fetch-Site','same-origin']),true);
  }
});
test('rejects other hosts, origins, sibling ports and duplicate security headers',()=>{
  const host=['Host','localhost:5173'];
  for (const headers of [
    [], ['Host','example.test:5173'], ['Host','localhost:5174'],
    [...host,'Host','localhost:5173'],
    [...host,'Origin','null'], [...host,'Origin','https://attacker.example'],
    [...host,'Origin','http://localhost:5174'],
    [...host,'Origin','http://127.0.0.1:5173'],
    [...host,'Origin','http://localhost:5173','Origin','http://localhost:5173'],
    [...host,'Sec-Fetch-Site','same-site'], [...host,'Sec-Fetch-Site','cross-site'],
  ]) assert.equal(validDevRequest(headers),false,JSON.stringify(headers));
});
