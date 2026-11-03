import {test} from 'node:test';
import assert from 'node:assert/strict';
import {compareMonthly} from '../src/ownership.js';
test('operating differential offsets the new payment exactly once',()=>{const r=compareMonthly({oldPayment:450000,newPayment:550000,oldCosts:[180000,50000,30000,20000],newCosts:[45000,70000,15000,20000]});assert.equal(r.oldTotal,730000);assert.equal(r.newTotal,700000);assert.equal(r.saving,30000);assert.equal(r.adjustedPayment,420000);});
test('higher operating costs and zero previous payment remain meaningful',()=>{const r=compareMonthly({oldPayment:0,newPayment:100,oldCosts:[0],newCosts:[50]});assert.equal(r.saving,-150);assert.equal(r.adjustedPayment,150);});
test('invalid costs are rejected',()=>assert.throws(()=>compareMonthly({oldPayment:0,newPayment:10,oldCosts:[NaN],newCosts:[0]})));
