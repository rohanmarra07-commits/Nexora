import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computePortfolioSummary,
  executePaperOrder,
  generateMarketSeries,
} from './paperTradingEngine';
import { PaperTradingState, StockSymbol } from '../types/nexora';

const sampleStock: StockSymbol = {
  symbol: 'TCS-SIM',
  name: 'Tata Consultancy (Sim)',
  sector: 'IT Services',
  exchange: 'NSE-SIM',
  basePrice: 3800,
  marketCapCr: 1380000,
  peRatio: 29.4,
  roePercent: 48.2,
  dividendYieldPercent: 1.4,
  description: 'Simulated enterprise IT services leader.',
  beta: 0.85,
};

function makeInitialState(): PaperTradingState {
  return {
    startingCapital: 1000000,
    cash: 1000000,
    positions: [],
    orders: [],
    watchlist: ['TCS-SIM'],
    journal: [],
    benchmarkReturnPct: 1.8,
    activeScenario: 'NORMAL',
  };
}

test('generateMarketSeries generates valid OHLC candlesticks across scenarios', () => {
  const normal = generateMarketSeries(sampleStock, '1M', 'NORMAL');
  const crash = generateMarketSeries(sampleStock, '1M', 'FLASH_CRASH');
  assert.equal(normal.length, 30);
  for (const c of normal) {
    assert.ok(c.high >= Math.max(c.open, c.close));
    assert.ok(c.low <= Math.min(c.open, c.close));
  }
  assert.ok(crash[crash.length - 1].close < normal[normal.length - 1].close);
});

test('executePaperOrder handles BUY, SELL, validation, and realized PnL', () => {
  const s0 = makeInitialState();
  const badQty = executePaperOrder(s0, {
    symbol: 'TCS-SIM',
    side: 'BUY',
    type: 'MARKET',
    quantity: 0,
    marketPrice: 3800,
  });
  assert.equal(badQty.ok, false);

  const buy = executePaperOrder(s0, {
    symbol: 'TCS-SIM',
    side: 'BUY',
    type: 'MARKET',
    quantity: 10,
    marketPrice: 3800,
    stopLoss: 3600,
    targetPrice: 4100,
  });
  assert.equal(buy.ok, true);
  assert.equal(buy.nextState.cash, 962000);
  assert.equal(buy.nextState.positions.length, 1);
  assert.equal(buy.nextState.positions[0].quantity, 10);

  const sell = executePaperOrder(buy.nextState, {
    symbol: 'TCS-SIM',
    side: 'SELL',
    type: 'MARKET',
    quantity: 4,
    marketPrice: 4000,
  });
  assert.equal(sell.ok, true);
  assert.equal(sell.nextState.cash, 978000);
  assert.equal(sell.nextState.positions[0].quantity, 6);
  assert.equal(sell.order?.realizedPnl, 800);

  const summary = computePortfolioSummary(sell.nextState, { 'TCS-SIM': 4000 });
  assert.equal(summary.holdingsValue, 24000);
  assert.equal(summary.totalPortfolioValue, 1002000);
  assert.equal(summary.realizedPnl, 800);
  assert.equal(summary.unrealizedPnl, 1200);
});
