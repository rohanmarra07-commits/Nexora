export interface CompoundInput {
  principal: number;
  monthlyContribution: number;
  annualRatePct: number;
  years: number;
  inflationRatePct: number;
}

export interface CompoundYearPoint {
  year: number;
  totalContributed: number;
  nominalValue: number;
  realValue: number;
  interestEarned: number;
}

export function calculateCompoundGrowth(input: CompoundInput): {
  schedule: CompoundYearPoint[];
  finalNominal: number;
  finalReal: number;
  totalContributed: number;
  totalGain: number;
} {
  const years = Math.max(1, Math.min(50, Math.round(input.years)));
  const principal = Math.max(0, input.principal);
  const monthly = Math.max(0, input.monthlyContribution);
  const annualRate = Math.max(0, input.annualRatePct) / 100;
  const monthlyRate = annualRate / 12;
  const inflation = Math.max(0, input.inflationRatePct) / 100;

  const schedule: CompoundYearPoint[] = [];
  let balance = principal;
  let contributed = principal;

  for (let y = 1; y <= years; y++) {
    for (let m = 0; m < 12; m++) {
      balance = balance * (1 + monthlyRate) + monthly;
      contributed += monthly;
    }
    const realValue = balance / Math.pow(1 + inflation, y);
    schedule.push({
      year: y,
      totalContributed: Math.round(contributed),
      nominalValue: Math.round(balance),
      realValue: Math.round(realValue),
      interestEarned: Math.round(balance - contributed),
    });
  }

  const last = schedule[schedule.length - 1];
  return {
    schedule,
    finalNominal: last.nominalValue,
    finalReal: last.realValue,
    totalContributed: last.totalContributed,
    totalGain: last.interestEarned,
  };
}

export interface BudgetInput {
  monthlyIncome: number;
  needsPct: number;
  wantsPct: number;
  savingsPct: number;
  currentEmergencyFund: number;
  targetMonths: number;
}

export function calculateBudgetRunway(input: BudgetInput) {
  const income = Math.max(0, input.monthlyIncome);
  const needsAmount = Math.round((income * input.needsPct) / 100);
  const wantsAmount = Math.round((income * input.wantsPct) / 100);
  const savingsAmount = Math.round((income * input.savingsPct) / 100);
  const monthlyEssentialBurn = Math.max(1, needsAmount);
  const targetFund = monthlyEssentialBurn * Math.max(1, input.targetMonths);
  const remainingGap = Math.max(0, targetFund - Math.max(0, input.currentEmergencyFund));
  const monthsToTarget =
    remainingGap === 0 ? 0 : savingsAmount > 0 ? Math.ceil(remainingGap / savingsAmount) : Infinity;
  const currentCoverageMonths = Number((Math.max(0, input.currentEmergencyFund) / monthlyEssentialBurn).toFixed(1));

  return {
    needsAmount,
    wantsAmount,
    savingsAmount,
    allocationTotalPct: input.needsPct + input.wantsPct + input.savingsPct,
    targetFund,
    remainingGap,
    monthsToTarget,
    currentCoverageMonths,
  };
}

export interface UnitEconomicsInput {
  unitPrice: number;
  unitCost: number;
  fixedMonthlyCost: number;
  marketingBudget: number;
  cac: number;
  monthlyLeads: number;
  conversionRatePct: number;
}

export function calculateUnitEconomics(input: UnitEconomicsInput) {
  const unitMargin = input.unitPrice - input.unitCost;
  const grossMarginPct = input.unitPrice > 0 ? Number(((unitMargin / input.unitPrice) * 100).toFixed(1)) : 0;
  const customersFromLeads = Math.floor(Math.max(0, input.monthlyLeads) * (Math.max(0, input.conversionRatePct) / 100));
  const customersFromBudget = input.cac > 0 ? Math.floor(Math.max(0, input.marketingBudget) / input.cac) : customersFromLeads;
  const estimatedMonthlyCustomers = Math.max(customersFromLeads, Math.min(customersFromLeads + customersFromBudget, Math.max(customersFromLeads, customersFromBudget)));
  const monthlyRevenue = Math.round(estimatedMonthlyCustomers * input.unitPrice);
  const monthlyVariableCost = Math.round(estimatedMonthlyCustomers * input.unitCost);
  const totalMonthlyCost = monthlyVariableCost + Math.max(0, input.fixedMonthlyCost) + Math.max(0, input.marketingBudget);
  const monthlyNetProfit = monthlyRevenue - totalMonthlyCost;
  const breakEvenUnits =
    unitMargin > 0
      ? Math.ceil((Math.max(0, input.fixedMonthlyCost) + Math.max(0, input.marketingBudget)) / unitMargin)
      : Infinity;

  const projection12Months = Array.from({ length: 12 }, (_, idx) => {
    const month = idx + 1;
    const growthFactor = 1 + idx * 0.08;
    const customers = Math.round(estimatedMonthlyCustomers * growthFactor);
    const rev = Math.round(customers * input.unitPrice);
    const cost = Math.round(customers * input.unitCost + input.fixedMonthlyCost + input.marketingBudget);
    return {
      month,
      revenue: rev,
      cost,
      profit: rev - cost,
    };
  });

  return {
    unitMargin: Math.round(unitMargin),
    grossMarginPct,
    estimatedMonthlyCustomers,
    monthlyRevenue,
    totalMonthlyCost,
    monthlyNetProfit,
    breakEvenUnits,
    projection12Months,
  };
}

export function simulateHistoricalInvestment(params: {
  mode: 'lump-sum' | 'sip';
  amount: number;
  years: number;
  cagrPct: number;
  volatilityPct: number;
  seed?: number;
}) {
  const years = Math.max(1, Math.min(20, params.years));
  const amount = Math.max(100, params.amount);
  const annualRate = params.cagrPct / 100;
  const monthlyRate = annualRate / 12;
  const vol = params.volatilityPct / 100;
  const seed = params.seed ?? 42;

  const points: { yearLabel: string; portfolioValue: number; investedCapital: number }[] = [];
  let value = params.mode === 'lump-sum' ? amount : 0;
  let invested = params.mode === 'lump-sum' ? amount : 0;

  for (let y = 1; y <= years; y++) {
    for (let m = 1; m <= 12; m++) {
      const wave = Math.sin((y * 12 + m + seed) * 0.65) * (vol * 0.25);
      const stepReturn = monthlyRate + wave / 12;
      if (params.mode === 'sip') {
        value = (value + amount) * (1 + stepReturn);
        invested += amount;
      } else {
        value = value * (1 + stepReturn);
      }
    }
    points.push({
      yearLabel: `Yr ${y}`,
      portfolioValue: Math.round(value),
      investedCapital: Math.round(invested),
    });
  }

  const finalPoint = points[points.length - 1];
  const absoluteReturnPct =
    finalPoint.investedCapital > 0
      ? Number((((finalPoint.portfolioValue - finalPoint.investedCapital) / finalPoint.investedCapital) * 100).toFixed(1))
      : 0;

  return {
    points,
    finalValue: finalPoint.portfolioValue,
    totalInvested: finalPoint.investedCapital,
    netGain: finalPoint.portfolioValue - finalPoint.investedCapital,
    absoluteReturnPct,
  };
}
