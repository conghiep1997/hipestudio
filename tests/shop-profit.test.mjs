import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { calculateProfit, DEFAULTS } from '../src/shop-profit.mjs';

const csv = (await readFile(new URL('../content/fixtures/calculation-cases.csv', import.meta.url), 'utf8')).trim().split(/\r?\n/);
const [header, ...rows] = csv.map((line) => line.split(','));
const cases = rows.map((row) => Object.fromEntries(header.map((key, index) => [key, row[index]])));

test('default sample matches the workbook review case', () => {
  const result = calculateProfit(DEFAULTS);
  assert.equal(result.profit, 118);
  assert.equal(result.margin, 0.472);
  assert.equal(result.breakEvenUnits, 2);
});

test('all eight source oracle cases match', () => {
  for (const row of cases) {
    const result = calculateProfit({ units:Number(row.units), listPrice:Number(row.list_price), unitCost:Number(row.unit_cost), discountRate:Number(row.discount_rate), feeRate:Number(row.fee_rate), fixedFee:Number(row.fixed_fee), shipping:Number(row.shipping), refunds:Number(row.refunds), adSpend:Number(row.ad_spend) });
    for (const key of ['grossSales','discount','netSales','variableFee','profit']) assert.equal(result[key], Number(row[`expected_${key === 'grossSales' ? 'gross_sales' : key === 'netSales' ? 'net_sales' : key === 'variableFee' ? 'variable_fee' : key}`]), `${row.case_id}: ${key}`);
    if (row.expected_margin) assert.equal(result.margin, Number(row.expected_margin), `${row.case_id}: margin`);
    else assert.equal(result.margin, null, `${row.case_id}: margin`);
    assert.equal(result.breakEvenUnits, row.expected_break_even_units ? Number(row.expected_break_even_units) : null, `${row.case_id}: break-even`);
  }
});

test('rejects missing, negative, non-integer units, and out-of-range percentages', () => {
  for (const patch of [{units:''},{units:-1},{units:1.2},{listPrice:-1},{discountRate:''},{feeRate:''},{discountRate:1.01},{feeRate:-0.01},{unitCost:''}]) {
    assert.throws(() => calculateProfit({ ...DEFAULTS, ...patch }), { name: 'ValidationError' });
  }
});

const noPeriodCosts = { ...DEFAULTS, listPrice: 20, unitCost: 8, discountRate: 0, feeRate: 0.1, fixedFee: 0, shipping: 0, refunds: 0, adSpend: 0 };

test('zero period costs require zero sales with positive contribution', () => {
  for (const units of [0, 1]) {
    const result = calculateProfit({ ...noPeriodCosts, units });
    assert.equal(result.breakEvenUnits, 0);
    assert.equal(result.profit, units * 10);
  }
});

test('positive period costs require at least one unit and round up at each threshold', () => {
  for (const [fixedFee, expected] of [[Number.MIN_VALUE, 1], [0.01, 1], [20, 2], [21, 3]]) {
    assert.equal(calculateProfit({ ...noPeriodCosts, fixedFee }).breakEvenUnits, expected, String(fixedFee));
  }
});

test('nonpositive contribution keeps break-even unavailable even without period costs', () => {
  for (const unitCost of [18, 19]) {
    for (const fixedFee of [0, 1]) {
      assert.equal(calculateProfit({ ...noPeriodCosts, unitCost, fixedFee }).breakEvenUnits, null);
    }
  }
});
