import {
  CandlePoint,
  OrderSide,
  OrderType,
  PaperOrder,
  PaperPosition,
  PaperTradingState,
  ScenarioType,
  StockSymbol,
} from '../types/nexora';

export function getScenarioMultiplier(scenario: ScenarioType, stepIndex: number): number {
  switch (scenario) {
    case 'BULL_RALLY':
      return 1 + 0.045 + Math.sin(stepIndex * 0.6) * 0.012;
    case 'FLASH_CRASH':
      return 1 - 0.085 - Math.abs(Math.cos(stepIndex * 0.8)) * 0.025;
    case 'VOLATILITY_SPIKE':
      return 1 + Math.sin(stepIndex * 1.9) * 0.055;
    case 'RATE_CUT':
      return 1 + 0.032 + Math.cos(stepIndex * 0.5) * 0.01;
    case 'NORMAL':
    default:
      return 1 + Math.sin(stepIndex * 0.45) * 0.008;
  }
}

export function generateMarketSeries(
  stock: StockSymbol,
  timeframe: '1D' | '1W' | '1M' | '1Y',
  scenario: ScenarioType,
  tickOffset = 0
): CandlePoint[] {
  const counts: Record<'1D' | '1W' | '1M' | '1Y', number> = {
    '1D': 24,
    '1W': 28,
    '1M': 30,
    '1Y': 36,
  };
  const count = counts[timeframe];
  const volatilityBase = stock.beta * (timeframe === '1D' ? 0.007 : timeframe === '1W' ? 0.014 : timeframe === '1M' ? 0.022 : 0.035);
  const symbolSeed = stock.symbol.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

  let prevClose = stock.basePrice * (timeframe === '1Y' ? 0.86 : timeframe === '1M' ? 0.95 : 0.985);
  const candles: CandlePoint[] = [];

  for (let i = 0; i < count; i++) {
    const wave = Math.sin((i + symbolSeed + tickOffset) * 0.72) * volatilityBase;
    const trend = timeframe === '1Y' ? 0.004 : timeframe === '1M' ? 0.0018 : 0.0006;
    const scenarioImpact = i >= count - 6 ? getScenarioMultiplier(scenario, i + tickOffset) - 1 : 0;
    const changePct = trend + wave + scenarioImpact * 0.28;

    const open = Number(prevClose.toFixed(2));
    const close = Number(Math.max(10, open * (1 + changePct)).toFixed(2));
    const spread = Math.max(open, close) * (volatilityBase * 0.65 + (scenario === 'VOLATILITY_SPIKE' ? 0.018 : 0.004));
    const high = Number((Math.max(open, close) + spread).toFixed(2));
    const low = Number(Math.max(5, Math.min(open, close) - spread * 0.9).toFixed(2));
    const volume = Math.round((85000 + ((symbolSeed * (i + 3)) % 65000)) * (scenario === 'FLASH_CRASH' || scenario === 'VOLATILITY_SPIKE' ? 1.8 : 1));

    const label =
      timeframe === '1D'
        ? `${String(9 + Math.floor(i / 4)).padStart(2, '0')}:${String((i % 4) * 15).padStart(2, '0')}`
        : timeframe === '1W'
        ? `D${Math.floor(i / 4) + 1}`
        : timeframe === '1M'
        ? `Day ${i + 1}`
        : `W${i + 1}`;

    candles.push({ time: label, open, high, low, close, volume });
    prevClose = close;
  }

  // Anchor non-1D series endpoints smoothly to the live 1D quote so chart close matches order ticket LTP
  if (timeframe !== '1D' && candles.length > 0) {
    const daySeries = generateMarketSeries(stock, '1D', scenario, tickOffset);
    const liveClose = daySeries[daySeries.length - 1].close;
    const currentLast = candles[candles.length - 1].close;
    const scale = currentLast > 0 ? liveClose / currentLast : 1;
    for (let i = 0; i < candles.length; i++) {
      const c = candles[i];
      c.open = Number((c.open * scale).toFixed(2));
      c.high = Number((c.high * scale).toFixed(2));
      c.low = Number((c.low * scale).toFixed(2));
      c.close = Number((c.close * scale).toFixed(2));
    }
  }

  return candles;
}

export function getLiveSimulatedPrice(
  stock: StockSymbol,
  scenario: ScenarioType,
  tickOffset = 0
): number {
  const series = generateMarketSeries(stock, '1D', scenario, tickOffset);
  return series[series.length - 1].close;
}

export interface OrderRequest {
  symbol: string;
  side: OrderSide;
  type: OrderType;
  quantity: number;
  marketPrice: number;
  limitPrice?: number;
  stopLoss?: number;
  targetPrice?: number;
}

export interface OrderResult {
  ok: boolean;
  error?: string;
  nextState: PaperTradingState;
  order?: PaperOrder;
}

export function executePaperOrder(state: PaperTradingState, req: OrderRequest): OrderResult {
  const qty = Math.floor(req.quantity);
  if (!Number.isFinite(qty) || qty <= 0) {
    return { ok: false, error: 'Quantity must be a positive whole number.', nextState: state };
  }
  if (!Number.isFinite(req.marketPrice) || req.marketPrice <= 0) {
    return { ok: false, error: 'Invalid market price.', nextState: state };
  }
  if (req.type === 'LIMIT' && (!req.limitPrice || req.limitPrice <= 0)) {
    return { ok: false, error: 'Enter a valid limit price.', nextState: state };
  }

  const executionPrice = req.type === 'LIMIT' && req.limitPrice ? Number(req.limitPrice.toFixed(2)) : Number(req.marketPrice.toFixed(2));
  const shouldFillImmediately =
    req.type === 'MARKET' ||
    (req.side === 'BUY' && executionPrice >= req.marketPrice) ||
    (req.side === 'SELL' && executionPrice <= req.marketPrice);

  const now = new Date().toISOString();
  const positions = state.positions.map((p) => ({ ...p }));
  const existingIdx = positions.findIndex((p) => p.symbol === req.symbol);

  if (req.side === 'BUY') {
    const totalCost = Number((executionPrice * qty).toFixed(2));
    if (totalCost > state.cash) {
      return {
        ok: false,
        error: `Insufficient virtual cash. Need ₹${totalCost.toLocaleString('en-IN')}, available ₹${state.cash.toLocaleString('en-IN')}.`,
        nextState: state,
      };
    }

    if (!shouldFillImmediately) {
      const pendingOrder: PaperOrder = {
        id: `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        symbol: req.symbol,
        side: 'BUY',
        type: 'LIMIT',
        quantity: qty,
        price: req.marketPrice,
        limitPrice: executionPrice,
        stopLoss: req.stopLoss,
        targetPrice: req.targetPrice,
        status: 'OPEN_LIMIT',
        realizedPnl: 0,
        timestamp: now,
        scenario: state.activeScenario,
      };
      return {
        ok: true,
        order: pendingOrder,
        nextState: {
          ...state,
          cash: Number((state.cash - totalCost).toFixed(2)),
          orders: [pendingOrder, ...state.orders],
        },
      };
    }

    if (existingIdx >= 0) {
      const pos = positions[existingIdx];
      const totalQty = pos.quantity + qty;
      const weightedAvg = (pos.avgPrice * pos.quantity + executionPrice * qty) / totalQty;
      positions[existingIdx] = {
        ...pos,
        quantity: totalQty,
        avgPrice: Number(weightedAvg.toFixed(2)),
        stopLoss: req.stopLoss ?? pos.stopLoss,
        targetPrice: req.targetPrice ?? pos.targetPrice,
        updatedAt: now,
      };
    } else {
      positions.push({
        symbol: req.symbol,
        quantity: qty,
        avgPrice: executionPrice,
        stopLoss: req.stopLoss,
        targetPrice: req.targetPrice,
        updatedAt: now,
      });
    }

    const filledOrder: PaperOrder = {
      id: `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      symbol: req.symbol,
      side: 'BUY',
      type: req.type,
      quantity: qty,
      price: executionPrice,
      limitPrice: req.limitPrice,
      stopLoss: req.stopLoss,
      targetPrice: req.targetPrice,
      status: 'FILLED',
      realizedPnl: 0,
      timestamp: now,
      scenario: state.activeScenario,
    };

    return {
      ok: true,
      order: filledOrder,
      nextState: {
        ...state,
        cash: Number((state.cash - totalCost).toFixed(2)),
        positions,
        orders: [filledOrder, ...state.orders],
      },
    };
  }

  // SELL side
  if (existingIdx < 0 || positions[existingIdx].quantity < qty) {
    const held = existingIdx >= 0 ? positions[existingIdx].quantity : 0;
    return {
      ok: false,
      error: `Insufficient holdings to sell ${qty} shares of ${req.symbol} (currently holding ${held}).`,
      nextState: state,
    };
  }

  if (!shouldFillImmediately) {
    const pendingSell: PaperOrder = {
      id: `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      symbol: req.symbol,
      side: 'SELL',
      type: 'LIMIT',
      quantity: qty,
      price: req.marketPrice,
      limitPrice: executionPrice,
      status: 'OPEN_LIMIT',
      realizedPnl: 0,
      timestamp: now,
      scenario: state.activeScenario,
    };
    return {
      ok: true,
      order: pendingSell,
      nextState: {
        ...state,
        orders: [pendingSell, ...state.orders],
      },
    };
  }

  const pos = positions[existingIdx];
  const proceeds = Number((executionPrice * qty).toFixed(2));
  const realizedPnl = Number(((executionPrice - pos.avgPrice) * qty).toFixed(2));

  if (pos.quantity === qty) {
    positions.splice(existingIdx, 1);
  } else {
    positions[existingIdx] = {
      ...pos,
      quantity: pos.quantity - qty,
      updatedAt: now,
    };
  }

  const filledSell: PaperOrder = {
    id: `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    symbol: req.symbol,
    side: 'SELL',
    type: req.type,
    quantity: qty,
    price: executionPrice,
    limitPrice: req.limitPrice,
    status: 'FILLED',
    realizedPnl,
    timestamp: now,
    scenario: state.activeScenario,
  };

  return {
    ok: true,
    order: filledSell,
    nextState: {
      ...state,
      cash: Number((state.cash + proceeds).toFixed(2)),
      positions,
      orders: [filledSell, ...state.orders],
    },
  };
}

export function computePortfolioSummary(
  state: PaperTradingState,
  priceMap: Record<string, number>
) {
  let holdingsValue = 0;
  let investedCost = 0;
  let unrealizedPnl = 0;

  const enrichedPositions = state.positions.map((pos: PaperPosition) => {
    const currentPrice = priceMap[pos.symbol] ?? pos.avgPrice;
    const marketValue = currentPrice * pos.quantity;
    const costBasis = pos.avgPrice * pos.quantity;
    const pnl = marketValue - costBasis;
    const pnlPct = costBasis > 0 ? (pnl / costBasis) * 100 : 0;

    holdingsValue += marketValue;
    investedCost += costBasis;
    unrealizedPnl += pnl;

    return {
      ...pos,
      currentPrice: Number(currentPrice.toFixed(2)),
      marketValue: Number(marketValue.toFixed(2)),
      pnl: Number(pnl.toFixed(2)),
      pnlPct: Number(pnlPct.toFixed(2)),
    };
  });

  const realizedPnl = state.orders.reduce((sum, o) => sum + (o.realizedPnl || 0), 0);
  const totalPortfolioValue = Number((state.cash + holdingsValue).toFixed(2));
  const totalReturn = Number((totalPortfolioValue - state.startingCapital).toFixed(2));
  const totalReturnPct =
    state.startingCapital > 0 ? Number(((totalReturn / state.startingCapital) * 100).toFixed(2)) : 0;

  return {
    totalPortfolioValue,
    holdingsValue: Number(holdingsValue.toFixed(2)),
    investedCost: Number(investedCost.toFixed(2)),
    unrealizedPnl: Number(unrealizedPnl.toFixed(2)),
    realizedPnl: Number(realizedPnl.toFixed(2)),
    totalReturn,
    totalReturnPct,
    alphaVsBenchmarkPct: Number((totalReturnPct - state.benchmarkReturnPct).toFixed(2)),
    enrichedPositions,
  };
}
