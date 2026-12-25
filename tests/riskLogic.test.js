'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { getRiskWeight, shouldFlag, calculateKPIs } = require('../src/riskLogic.js');

test('risk weights follow the documented rating bands', () => {
  assert.equal(getRiskWeight('AAA'), 0.20);
  assert.equal(getRiskWeight('AA'), 0.20);
  assert.equal(getRiskWeight('A'), 0.50);
  assert.equal(getRiskWeight('BBB'), 0.75);
  assert.equal(getRiskWeight('BB'), 1.00);
  assert.equal(getRiskWeight('B'), 1.00);
  assert.equal(getRiskWeight('CCC'), 1.50);
});

test('watchlist flags late payment, KYC gap, or C rating only', () => {
  const clean = { Days_Past_Due: 0, KYC_Status: 'Valid', Credit_Rating: 'BBB' };
  assert.equal(shouldFlag(clean), false);
  assert.equal(shouldFlag({ ...clean, Days_Past_Due: 1 }), true);
  assert.equal(shouldFlag({ ...clean, KYC_Status: 'Expired' }), true);
  assert.equal(shouldFlag({ ...clean, KYC_Status: 'Expiring Soon' }), true);
  assert.equal(shouldFlag({ ...clean, Credit_Rating: 'CCC' }), true);
});

test('KPIs sum exposure, weight RWA, and count alerts', () => {
  const portfolio = [
    { Days_Past_Due: 0, KYC_Status: 'Valid', Credit_Rating: 'AA', Outstanding_Balance: 100 },
    { Days_Past_Due: 5, KYC_Status: 'Valid', Credit_Rating: 'CCC', Outstanding_Balance: 200 },
  ];
  const kpis = calculateKPIs(portfolio);
  assert.equal(kpis.totalExposure, 300);
  assert.equal(kpis.rwa, 100 * 0.20 + 200 * 1.50);
  assert.equal(kpis.activeAlerts, 1);
});
