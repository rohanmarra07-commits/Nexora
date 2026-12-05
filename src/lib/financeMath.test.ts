import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateBudgetRunway,
  calculateCompoundGrowth,
  calculateUnitEconomics,
  simulateHistoricalInvestment,
} from './financeMath';

test('calculateCompoundGrowth computes nominal and inflation-adjusted real returns', () => {
  const result = calculateCompoundGrowth({
    principal: 100000,
    monthlyContribution: 5000,
    annualRatePct: 12,
    years: 10,
    inflationRatePct: 6,
  });

  assert.equal(result.schedule.length, 10);
  assert.ok(result.finalNominal > result.totalContributed);
  assert.ok(result.finalReal < result.finalNominal);
  assert.equal(result.totalContributed, 100000 + 5000 * 120);
});

test('calculateBudgetRunway calculates emergency fund target and months to reach it', () => {
  const result = calculateBudgetRunway({
    monthlyIncome: 50000,
    needsPct: 50,
    wantsPct: 30,
    savingsPct: 20,
    currentEmergencyFund: 50000,
    targetMonths: 6,
  });

  assert.equal(result.needsAmount, 25000);
  assert.equal(result.savingsAmount, 10000);
  assert.equal(result.targetFund, 150000);
  assert.equal(result.remainingGap, 100000);
  assert.equal(result.monthsToTarget, 10);
  assert.equal(result.currentCoverageMonths, 2);
});

test('calculateUnitEconomics computes break-even units and gross margin accurately', () => {
  const result = calculateUnitEconomics({
    unitPrice: 1000,
    unitCost: 400,
    fixedMonthlyCost: 30000,
    marketingBudget: 12000,
    cac: 300,
    monthlyLeads: 400,
    conversionRatePct: 15,
  });

  assert.equal(result.unitMargin, 600);
  assert.equal(result.grossMarginPct, 60);
  assert.equal(result.breakEvenUnits, 70);
  assert.equal(result.projection12Months.length, 12);
});

test('simulateHistoricalInvestment supports both SIP and lump-sum modes', () => {
  const sip = simulateHistoricalInvestment({
    mode: 'sip',
    amount: 5000,
    years: 5,
    cagrPct: 12,
    volatilityPct: 14,
  });
  const lump = simulateHistoricalInvestment({
    mode: 'lump-sum',
    amount: 300000,
    years: 5,
    cagrPct: 12,
    volatilityPct: 14,
  });

  assert.equal(sip.totalInvested, 300000);
  assert.ok(sip.finalValue > 300000);
  assert.equal(lump.totalInvested, 300000);
  assert.ok(lump.finalValue > sip.finalValue);
});
