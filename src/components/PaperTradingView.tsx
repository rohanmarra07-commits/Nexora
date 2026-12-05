import { useMemo, useState } from 'react';
import { BookMarked, RefreshCw, ShieldAlert, Star } from 'lucide-react';
import { apiRequest } from '../api/client';
import {
  computePortfolioSummary,
  generateMarketSeries,
  getLiveSimulatedPrice,
} from '../lib/paperTradingEngine';
import {
  OrderSide,
  OrderType,
  ScenarioType,
  StockSymbol,
  UserProfile,
} from '../types/nexora';

interface PaperTradingViewProps {
  user: UserProfile;
  stocks: StockSymbol[];
  onUserUpdated: (user: UserProfile) => void;
}

const SCENARIO_LABELS: { id: ScenarioType; label: string; summary: string }[] = [
  { id: 'NORMAL', label: 'Normal Session', summary: 'Balanced liquidity & moderate intraday noise' },
  { id: 'BULL_RALLY', label: 'Bullish Rally', summary: 'Strong earnings & institutional inflow momentum' },
  { id: 'FLASH_CRASH', label: 'Flash Crash (-8%)', summary: 'Sudden macro shock & rapid drawdown test' },
  { id: 'VOLATILITY_SPIKE', label: 'High Volatility', summary: 'Wide intraday whipsaws around policy news' },
  { id: 'RATE_CUT', label: 'Central Bank Rate Cut', summary: 'Easing cycle lifting rate-sensitive sectors' },
];

export function PaperTradingView({ user, stocks, onUserUpdated }: PaperTradingViewProps) {
  const [selectedSymbol, setSelectedSymbol] = useState<string>(stocks[0]?.symbol ?? 'TCS-SIM');
  const [timeframe, setTimeframe] = useState<'1D' | '1W' | '1M' | '1Y'>('1M');
  const [tickOffset, setTickOffset] = useState(0);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  // Order Ticket State
  const [orderSide, setOrderSide] = useState<OrderSide>('BUY');
  const [orderType, setOrderType] = useState<OrderType>('MARKET');
  const [quantity, setQuantity] = useState<number>(5);
  const [limitPrice, setLimitPrice] = useState<string>('');
  const [stopLoss, setStopLoss] = useState<string>('');
  const [targetPrice, setTargetPrice] = useState<string>('');
  const [orderError, setOrderError] = useState<string | null>(null);
  const [orderNotice, setOrderNotice] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Bottom Workspace Tab
  const [bottomTab, setBottomTab] = useState<'positions' | 'orders' | 'journal' | 'benchmark'>('positions');
  const [resetCapitalInput, setResetCapitalInput] = useState<number>(user.paperTrading.startingCapital);

  // Trading Journal Form
  const [journalThesis, setJournalThesis] = useState('');
  const [journalExpectation, setJournalExpectation] = useState('');
  const [journalRisk, setJournalRisk] = useState('');
  const [journalLesson, setJournalLesson] = useState('');
  const [journalEmotion, setJournalEmotion] = useState<'Calm' | 'Confident' | 'FOMO' | 'Cautious' | 'Anxious'>('Calm');

  const activeStock = stocks.find((s) => s.symbol === selectedSymbol) ?? stocks[0];
  const activeScenario = user.paperTrading.activeScenario;

  const priceMap = useMemo(() => {
    const map: Record<string, number> = {};
    for (const st of stocks) {
      map[st.symbol] = getLiveSimulatedPrice(st, activeScenario, tickOffset);
    }
    return map;
  }, [stocks, activeScenario, tickOffset]);

  const candles = useMemo(
    () => generateMarketSeries(activeStock, timeframe, activeScenario, tickOffset),
    [activeStock, timeframe, activeScenario, tickOffset]
  );

  const currentPrice = priceMap[activeStock.symbol] ?? activeStock.basePrice;
  const openPrice = candles[0]?.open ?? activeStock.basePrice;
  const sessionChangePct = Number((((currentPrice - openPrice) / openPrice) * 100).toFixed(2));
  const portfolio = useMemo(
    () => computePortfolioSummary(user.paperTrading, priceMap),
    [user.paperTrading, priceMap]
  );

  const inspectedCandle = hoveredIdx !== null && candles[hoveredIdx] ? candles[hoveredIdx] : candles[candles.length - 1];

  async function handlePlaceOrder(e: React.FormEvent) {
    e.preventDefault();
    setOrderError(null);
    setOrderNotice(null);
    setSubmitting(true);
    try {
      const res = await apiRequest<{ user: UserProfile }>('/api/trading/order', {
        method: 'POST',
        body: JSON.stringify({
          symbol: activeStock.symbol,
          side: orderSide,
          type: orderType,
          quantity,
          marketPrice: currentPrice,
          limitPrice: orderType === 'LIMIT' ? Number(limitPrice) : undefined,
          stopLoss: stopLoss ? Number(stopLoss) : undefined,
          targetPrice: targetPrice ? Number(targetPrice) : undefined,
        }),
      });
      onUserUpdated(res.user);
      setOrderNotice(
        `${orderSide} ${quantity} ${activeStock.symbol} (${orderType}) submitted at ₹${(
          orderType === 'LIMIT' && limitPrice ? Number(limitPrice) : currentPrice
        ).toLocaleString('en-IN')}.`
      );
    } catch (err: unknown) {
      setOrderError(err instanceof Error ? err.message : 'Order failed.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleQuickSell(symbol: string, qty: number) {
    setOrderError(null);
    setOrderNotice(null);
    try {
      const res = await apiRequest<{ user: UserProfile }>('/api/trading/order', {
        method: 'POST',
        body: JSON.stringify({
          symbol,
          side: 'SELL',
          type: 'MARKET',
          quantity: qty,
          marketPrice: priceMap[symbol] ?? currentPrice,
        }),
      });
      onUserUpdated(res.user);
      setOrderNotice(`Closed ${qty} shares of ${symbol} at simulated market price.`);
    } catch (err: unknown) {
      setOrderError(err instanceof Error ? err.message : 'Failed to close position.');
    }
  }

  async function handleScenarioChange(scenario: ScenarioType) {
    const res = await apiRequest<{ user: UserProfile }>('/api/trading/scenario', {
      method: 'POST',
      body: JSON.stringify({ scenario }),
    });
    onUserUpdated(res.user);
  }

  async function handleToggleWatchlist(symbol: string) {
    const res = await apiRequest<{ user: UserProfile }>('/api/trading/watchlist', {
      method: 'POST',
      body: JSON.stringify({ symbol }),
    });
    onUserUpdated(res.user);
  }

  async function handleResetCapital() {
    const res = await apiRequest<{ user: UserProfile }>('/api/trading/reset', {
      method: 'POST',
      body: JSON.stringify({ startingCapital: resetCapitalInput }),
    });
    onUserUpdated(res.user);
    setOrderNotice(`Paper portfolio reset to ₹${resetCapitalInput.toLocaleString('en-IN')} virtual capital.`);
  }

  async function handleJournalSubmit(e: React.FormEvent) {
    e.preventDefault();
    setOrderError(null);
    try {
      const res = await apiRequest<{ user: UserProfile }>('/api/trading/journal', {
        method: 'POST',
        body: JSON.stringify({
          symbol: activeStock.symbol,
          side: orderSide,
          thesis: journalThesis,
          expectation: journalExpectation,
          mistakesOrRisk: journalRisk,
          lessonLearned: journalLesson,
          emotion: journalEmotion,
        }),
      });
      onUserUpdated(res.user);
      setJournalThesis('');
      setJournalExpectation('');
      setJournalRisk('');
      setJournalLesson('');
      setOrderNotice('Trading Journal entry saved (+35 XP).');
    } catch (err: unknown) {
      setOrderError(err instanceof Error ? err.message : 'Could not save journal entry.');
    }
  }

  // Candlestick geometry math
  const minLow = Math.min(...candles.map((c) => c.low)) * 0.995;
  const maxHigh = Math.max(...candles.map((c) => c.high)) * 1.005;
  const priceSpan = Math.max(1, maxHigh - minLow);
  const maxVol = Math.max(...candles.map((c) => c.volume), 1);

  return (
    <div className="space-y-6">
      {/* Safety Banner */}
      <div className="flex flex-col justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-950/20 px-5 py-3.5 sm:flex-row sm:items-center">
        <div className="flex items-center gap-2.5 text-xs text-amber-200">
          <ShieldAlert className="h-4 w-4 shrink-0 text-amber-400" aria-hidden="true" />
          <span>
            Simulated Virtual Paper Trading · No real money or live brokerage orders · Past or virtual profits do not
            guarantee real-world returns.
          </span>
        </div>
        <button
          type="button"
          onClick={() => setTickOffset((t) => t + 1)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-slate-500 hover:text-white whitespace-nowrap shrink-0"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Simulate Next Market Tick</span>
        </button>
      </div>

      {/* Portfolio KPI Strip */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-xl border border-slate-800 bg-[#11192B] p-4">
          <p className="text-xs text-slate-400">Available Virtual Cash</p>
          <p className="mt-1 font-mono text-xl font-semibold text-white tabular-nums">
            ₹{user.paperTrading.cash.toLocaleString('en-IN')}
          </p>
          <p className="mt-1 font-mono text-[11px] text-slate-400 tabular-nums">
            Starting: ₹{user.paperTrading.startingCapital.toLocaleString('en-IN')}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#11192B] p-4">
          <p className="text-xs text-slate-400">Total Portfolio Value</p>
          <p className="mt-1 font-mono text-xl font-semibold text-white tabular-nums">
            ₹{portfolio.totalPortfolioValue.toLocaleString('en-IN')}
          </p>
          <p className="mt-1 font-mono text-[11px] text-slate-400 tabular-nums">
            Holdings: ₹{portfolio.holdingsValue.toLocaleString('en-IN')}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#11192B] p-4">
          <p className="text-xs text-slate-400">Unrealized &amp; Realized P&amp;L</p>
          <p
            className={`mt-1 font-mono text-xl font-semibold tabular-nums ${
              portfolio.totalReturn >= 0 ? 'text-emerald-400' : 'text-red-400'
            }`}
          >
            {portfolio.totalReturn >= 0 ? '+' : ''}₹{portfolio.totalReturn.toLocaleString('en-IN')}
          </p>
          <p className="mt-1 font-mono text-[11px] text-slate-400 tabular-nums">
            Realized: ₹{portfolio.realizedPnl.toLocaleString('en-IN')}
          </p>
        </div>

        <div className="rounded-xl border border-slate-800 bg-[#11192B] p-4">
          <p className="text-xs text-slate-400">Overall Return vs. NIFTY50 Benchmark</p>
          <p
            className={`mt-1 font-mono text-xl font-semibold tabular-nums ${
              portfolio.totalReturnPct >= 0 ? 'text-emerald-400' : 'text-red-400'
            }`}
          >
            {portfolio.totalReturnPct >= 0 ? '+' : ''}
            {portfolio.totalReturnPct}%
          </p>
          <p className="mt-1 font-mono text-[11px] text-slate-400 tabular-nums">
            Benchmark: +{user.paperTrading.benchmarkReturnPct}% · Alpha: {portfolio.alphaVsBenchmarkPct >= 0 ? '+' : ''}
            {portfolio.alphaVsBenchmarkPct}%
          </p>
        </div>
      </div>

      {/* Main Terminal Grid: Watchlist (3) | Chart + Scenarios (6) | Order Ticket (3) */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
        {/* Watchlist & Symbol Selector */}
        <aside className="rounded-xl border border-slate-800 bg-[#11192B] p-4 xl:col-span-3">
          <h2 className="font-display text-sm font-semibold text-white">Simulated Market Watchlist</h2>
          <p className="mt-0.5 text-[11px] text-slate-400">Select a stock to chart &amp; trade</p>

          <div className="mt-3 divide-y divide-slate-800/70">
            {stocks.map((st) => {
              const p = priceMap[st.symbol];
              const chgPct = Number((((p - st.basePrice) / st.basePrice) * 100).toFixed(2));
              const inWatchlist = user.paperTrading.watchlist.includes(st.symbol);
              const active = st.symbol === activeStock.symbol;
              return (
                <div
                  key={st.symbol}
                  className={`flex items-center justify-between gap-2 py-2.5 px-2 rounded-lg transition-colors ${
                    active ? 'bg-blue-950/50 border border-blue-500/40' : 'hover:bg-slate-800/40'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedSymbol(st.symbol)}
                    className="flex-1 text-left"
                  >
                    <p className="text-xs font-semibold text-white">{st.symbol}</p>
                    <p className="text-[11px] text-slate-400 truncate max-w-[125px]">{st.sector}</p>
                  </button>
                  <div className="text-right">
                    <p className="font-mono text-xs font-medium text-white tabular-nums">
                      ₹{p.toLocaleString('en-IN')}
                    </p>
                    <p className={`font-mono text-[11px] tabular-nums ${chgPct >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                      {chgPct >= 0 ? '+' : ''}
                      {chgPct}%
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleToggleWatchlist(st.symbol)}
                    aria-label={`${inWatchlist ? 'Remove' : 'Add'} ${st.symbol} watchlist`}
                    className={`p-1 rounded ${inWatchlist ? 'text-amber-400' : 'text-slate-600 hover:text-slate-300'}`}
                  >
                    <Star className="h-3.5 w-3.5" fill={inWatchlist ? 'currentColor' : 'none'} />
                  </button>
                </div>
              );
            })}
          </div>
        </aside>

        {/* Interactive Candlestick Chart & Market Scenarios */}
        <section className="flex flex-col justify-between rounded-xl border border-slate-800 bg-[#11192B] p-5 xl:col-span-6">
          <div>
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs text-slate-400">
                  {activeStock.exchange} · {activeStock.sector} · P/E {activeStock.peRatio}x
                </p>
                <div className="mt-1 flex items-baseline gap-3">
                  <h2 className="font-display text-xl font-bold text-white">{activeStock.symbol}</h2>
                  <span className="font-mono text-xl font-semibold text-white tabular-nums">
                    ₹{currentPrice.toLocaleString('en-IN')}
                  </span>
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      sessionChangePct >= 0 ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  >
                    {sessionChangePct >= 0 ? '▲' : '▼'} {sessionChangePct >= 0 ? '+' : ''}
                    {sessionChangePct}%
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-[#0B111E] p-1">
                {(['1D', '1W', '1M', '1Y'] as const).map((tf) => (
                  <button
                    key={tf}
                    type="button"
                    onClick={() => setTimeframe(tf)}
                    className={`rounded px-2.5 py-1 font-mono text-xs font-medium ${
                      timeframe === tf ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {tf}
                  </button>
                ))}
              </div>
            </div>

            {/* OHLC Readout */}
            <div className="mt-3 flex flex-wrap gap-4 border-y border-slate-800/80 py-2 font-mono text-[11px] text-slate-400 tabular-nums">
              <span>{inspectedCandle.time}</span>
              <span>O: ₹{inspectedCandle.open}</span>
              <span>H: ₹{inspectedCandle.high}</span>
              <span>L: ₹{inspectedCandle.low}</span>
              <span className="text-white">C: ₹{inspectedCandle.close}</span>
              <span>Vol: {inspectedCandle.volume.toLocaleString('en-IN')}</span>
            </div>

            {/* Custom SVG Candlestick & Volume Chart */}
            <div className="mt-3 h-72 w-full rounded-lg border border-slate-800/80 bg-[#0B111E] p-2">
              <svg
                viewBox="0 0 640 240"
                className="h-full w-full"
                data-testid="paper-candlestick-chart"
                role="img"
                aria-label={`${activeStock.symbol} simulated candlestick chart`}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                {/* Grid lines + Price Axis Labels */}
                {[0.15, 0.45, 0.75].map((g) => {
                  const tickPrice = Math.round(maxHigh - g * priceSpan);
                  const yPos = 20 + g * 160;
                  return (
                    <g key={g}>
                      <line
                        x1="10"
                        x2="582"
                        y1={yPos}
                        y2={yPos}
                        stroke="#1E293B"
                        strokeDasharray="3 3"
                        strokeWidth="1"
                      />
                      <text x="588" y={yPos + 3} fill="#64748B" fontSize="9" fontFamily="monospace">
                        ₹{tickPrice}
                      </text>
                    </g>
                  );
                })}

                {/* SMA-10 Trend Line */}
                <polyline
                  fill="none"
                  stroke="#3B82F6"
                  strokeWidth="1.5"
                  opacity="0.75"
                  points={candles
                    .map((c, i) => {
                      const slice = candles.slice(Math.max(0, i - 4), i + 1);
                      const avg = slice.reduce((s, item) => s + item.close, 0) / slice.length;
                      const x = 14 + (i / candles.length) * 562 + 8;
                      const y = 20 + ((maxHigh - avg) / priceSpan) * 160;
                      return `${x},${y}`;
                    })
                    .join(' ')}
                />

                {/* Candles & Volume Bars */}
                {candles.map((c, i) => {
                  const slotW = 562 / candles.length;
                  const cx = 14 + i * slotW + slotW / 2;
                  const bodyW = Math.max(5, slotW * 0.54);
                  const yHigh = 20 + ((maxHigh - c.high) / priceSpan) * 160;
                  const yLow = 20 + ((maxHigh - c.low) / priceSpan) * 160;
                  const yOpen = 20 + ((maxHigh - c.open) / priceSpan) * 160;
                  const yClose = 20 + ((maxHigh - c.close) / priceSpan) * 160;
                  const isUp = c.close >= c.open;
                  const color = isUp ? '#10B981' : '#EF4444';
                  const bodyTop = Math.min(yOpen, yClose);
                  const bodyH = Math.max(2, Math.abs(yClose - yOpen));
                  const volH = Math.max(3, (c.volume / maxVol) * 38);

                  return (
                    <g key={i} onMouseEnter={() => setHoveredIdx(i)} className="cursor-crosshair">
                      <rect
                        x={cx - slotW / 2}
                        y={10}
                        width={slotW}
                        height={225}
                        fill={hoveredIdx === i ? 'rgba(59,130,246,0.08)' : 'transparent'}
                      />
                      <line x1={cx} x2={cx} y1={yHigh} y2={yLow} stroke={color} strokeWidth="1.3" />
                      <rect x={cx - bodyW / 2} y={bodyTop} width={bodyW} height={bodyH} fill={color} rx="1" />
                      <rect
                        x={cx - bodyW / 2}
                        y={230 - volH}
                        width={bodyW}
                        height={volH}
                        fill={color}
                        opacity="0.35"
                      />
                    </g>
                  );
                })}
              </svg>
            </div>
          </div>

          {/* Market Scenario Simulator */}
          <div className="mt-4 border-t border-slate-800 pt-4">
            <p className="text-xs font-medium text-slate-300">Inject Market Scenario Stress Test</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {SCENARIO_LABELS.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => handleScenarioChange(sc.id)}
                  title={sc.summary}
                  className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                    activeScenario === sc.id
                      ? 'border-blue-500 bg-blue-600 text-white'
                      : 'border-slate-700 bg-[#0B111E] text-slate-300 hover:border-slate-500 hover:text-white'
                  }`}
                >
                  {sc.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Order Ticket */}
        <section className="rounded-xl border border-slate-800 bg-[#11192B] p-5 xl:col-span-3">
          <h2 className="font-display text-sm font-semibold text-white">Virtual Order Ticket</h2>
          <p className="mt-0.5 text-[11px] text-slate-400">Practice Market, Limit, Stop-Loss &amp; Target orders</p>

          <form onSubmit={handlePlaceOrder} className="mt-4 space-y-3.5">
            <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#0B111E] p-1 border border-slate-800">
              <button
                type="button"
                onClick={() => setOrderSide('BUY')}
                className={`rounded-md py-1.5 text-xs font-semibold transition-colors ${
                  orderSide === 'BUY' ? 'bg-emerald-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                BUY
              </button>
              <button
                type="button"
                onClick={() => setOrderSide('SELL')}
                className={`rounded-md py-1.5 text-xs font-semibold transition-colors ${
                  orderSide === 'SELL' ? 'bg-red-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                SELL
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1 rounded-lg bg-[#0B111E] p-1 border border-slate-800">
              <button
                type="button"
                onClick={() => setOrderType('MARKET')}
                className={`rounded-md py-1.5 text-xs font-medium ${
                  orderType === 'MARKET' ? 'bg-slate-800 text-white' : 'text-slate-400'
                }`}
              >
                Market Order
              </button>
              <button
                type="button"
                onClick={() => setOrderType('LIMIT')}
                className={`rounded-md py-1.5 text-xs font-medium ${
                  orderType === 'LIMIT' ? 'bg-slate-800 text-white' : 'text-slate-400'
                }`}
              >
                Limit Order
              </button>
            </div>

            <div>
              <label htmlFor="ord-qty" className="block text-xs text-slate-300">
                Quantity (Shares)
              </label>
              <input
                id="ord-qty"
                type="number"
                min={1}
                step={1}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2 font-mono text-sm text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            {orderType === 'LIMIT' && (
              <div>
                <label htmlFor="ord-limit" className="block text-xs text-slate-300">
                  Limit Price (₹)
                </label>
                <input
                  id="ord-limit"
                  type="number"
                  step="0.05"
                  required
                  value={limitPrice}
                  onChange={(e) => setLimitPrice(e.target.value)}
                  placeholder={String(currentPrice)}
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-3 py-2 font-mono text-sm text-white focus:border-blue-500 focus:outline-none"
                />
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="ord-sl" className="block text-[11px] text-slate-400">
                  Stop-Loss (Opt.)
                </label>
                <input
                  id="ord-sl"
                  type="number"
                  step="0.05"
                  value={stopLoss}
                  onChange={(e) => setStopLoss(e.target.value)}
                  placeholder="₹"
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-2.5 py-1.5 font-mono text-xs text-white focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div>
                <label htmlFor="ord-tgt" className="block text-[11px] text-slate-400">
                  Target Price (Opt.)
                </label>
                <input
                  id="ord-tgt"
                  type="number"
                  step="0.05"
                  value={targetPrice}
                  onChange={(e) => setTargetPrice(e.target.value)}
                  placeholder="₹"
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-[#0B111E] px-2.5 py-1.5 font-mono text-xs text-white focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#0B111E] p-3 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Est. Order Value</span>
                <span className="font-mono font-semibold text-white tabular-nums">
                  ₹
                  {(
                    (orderType === 'LIMIT' && limitPrice ? Number(limitPrice) : currentPrice) * quantity
                  ).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            {orderError && (
              <div className="rounded-lg border border-red-500/40 bg-red-950/40 p-2.5 text-xs text-red-200">
                {orderError}
              </div>
            )}
            {orderNotice && (
              <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/30 p-2.5 text-xs text-emerald-200">
                {orderNotice}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className={`w-full rounded-lg py-2.5 text-xs font-semibold text-white transition-colors ${
                orderSide === 'BUY' ? 'bg-emerald-600 hover:bg-emerald-500' : 'bg-red-600 hover:bg-red-500'
              }`}
            >
              {submitting ? 'Executing...' : `Place Virtual ${orderSide} Order`}
            </button>
          </form>

          {/* Configure / Reset Virtual Capital */}
          <div className="mt-5 border-t border-slate-800 pt-4">
            <label htmlFor="reset-cap" className="block text-[11px] text-slate-400">
              Configure / Reset Virtual Balance
            </label>
            <div className="mt-1.5 flex gap-2">
              <select
                id="reset-cap"
                value={resetCapitalInput}
                onChange={(e) => setResetCapitalInput(Number(e.target.value))}
                className="flex-1 rounded-lg border border-slate-700 bg-[#0B111E] px-2.5 py-1.5 font-mono text-xs text-white"
              >
                <option value={500000}>₹5,00,000</option>
                <option value={1000000}>₹10,00,000</option>
                <option value={2500000}>₹25,00,000</option>
              </select>
              <button
                type="button"
                onClick={handleResetCapital}
                className="rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-slate-500 hover:text-white"
              >
                Reset
              </button>
            </div>
          </div>
        </section>
      </div>

      {/* Bottom Workspace: Positions | Order History | Trading Journal | Benchmark */}
      <section className="rounded-xl border border-slate-800 bg-[#11192B] p-6">
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-4">
          {[
            { id: 'positions', label: `Open Positions (${portfolio.enrichedPositions.length})` },
            { id: 'orders', label: `Order History (${user.paperTrading.orders.length})` },
            { id: 'journal', label: `Trading Journal (${user.paperTrading.journal.length})` },
            { id: 'benchmark', label: 'Benchmark & Analytics' },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setBottomTab(tab.id as typeof bottomTab)}
              className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap ${
                bottomTab === tab.id ? 'bg-blue-600 text-white' : 'bg-[#0B111E] text-slate-400 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {bottomTab === 'positions' && (
          <div className="mt-4 overflow-x-auto">
            {portfolio.enrichedPositions.length > 0 ? (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2.5 pr-4 font-medium">Symbol</th>
                    <th className="py-2.5 pr-4 text-right font-medium">Qty</th>
                    <th className="py-2.5 pr-4 text-right font-medium">Avg Cost</th>
                    <th className="py-2.5 pr-4 text-right font-medium">LTP</th>
                    <th className="py-2.5 pr-4 text-right font-medium">SL / Target</th>
                    <th className="py-2.5 pr-4 text-right font-medium">Unrealized P&amp;L</th>
                    <th className="py-2.5 text-right font-medium">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {portfolio.enrichedPositions.map((pos) => (
                    <tr key={pos.symbol}>
                      <td className="py-3 pr-4 font-semibold text-white">{pos.symbol}</td>
                      <td className="py-3 pr-4 text-right font-mono tabular-nums">{pos.quantity}</td>
                      <td className="py-3 pr-4 text-right font-mono tabular-nums">₹{pos.avgPrice}</td>
                      <td className="py-3 pr-4 text-right font-mono tabular-nums">₹{pos.currentPrice}</td>
                      <td className="py-3 pr-4 text-right font-mono text-slate-400 tabular-nums">
                        {pos.stopLoss ? `₹${pos.stopLoss}` : '—'} / {pos.targetPrice ? `₹${pos.targetPrice}` : '—'}
                      </td>
                      <td
                        className={`py-3 pr-4 text-right font-mono font-semibold tabular-nums ${
                          pos.pnl >= 0 ? 'text-emerald-400' : 'text-red-400'
                        }`}
                      >
                        {pos.pnl >= 0 ? '+' : ''}₹{pos.pnl.toLocaleString('en-IN')} ({pos.pnlPct}%)
                      </td>
                      <td className="py-3 text-right">
                        <button
                          type="button"
                          onClick={() => handleQuickSell(pos.symbol, pos.quantity)}
                          className="rounded border border-slate-700 px-2.5 py-1 text-xs text-slate-200 hover:border-red-500 hover:text-red-300"
                        >
                          Close Position
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="py-6 text-center text-xs text-slate-400">
                No open positions yet. Select a stock from the watchlist and place your first virtual trade above.
              </p>
            )}
          </div>
        )}

        {bottomTab === 'orders' && (
          <div className="mt-4 overflow-x-auto">
            {user.paperTrading.orders.length > 0 ? (
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="py-2.5 pr-4 font-medium">Time</th>
                    <th className="py-2.5 pr-4 font-medium">Symbol</th>
                    <th className="py-2.5 pr-4 font-medium">Side / Type</th>
                    <th className="py-2.5 pr-4 text-right font-medium">Qty</th>
                    <th className="py-2.5 pr-4 text-right font-medium">Price</th>
                    <th className="py-2.5 pr-4 font-medium">Status</th>
                    <th className="py-2.5 text-right font-medium">Realized P&amp;L</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/70">
                  {user.paperTrading.orders.map((ord) => (
                    <tr key={ord.id}>
                      <td className="py-2.5 pr-4 font-mono text-slate-400">{ord.timestamp.slice(11, 19)}</td>
                      <td className="py-2.5 pr-4 font-medium text-white">{ord.symbol}</td>
                      <td className="py-2.5 pr-4">
                        <span className={ord.side === 'BUY' ? 'text-emerald-400' : 'text-red-400'}>{ord.side}</span> ·{' '}
                        {ord.type}
                      </td>
                      <td className="py-2.5 pr-4 text-right font-mono tabular-nums">{ord.quantity}</td>
                      <td className="py-2.5 pr-4 text-right font-mono tabular-nums">₹{ord.price}</td>
                      <td className="py-2.5 pr-4 text-slate-300">{ord.status}</td>
                      <td
                        className={`py-2.5 text-right font-mono tabular-nums ${
                          ord.realizedPnl > 0 ? 'text-emerald-400' : ord.realizedPnl < 0 ? 'text-red-400' : 'text-slate-400'
                        }`}
                      >
                        {ord.realizedPnl !== 0 ? `₹${ord.realizedPnl.toLocaleString('en-IN')}` : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="py-6 text-center text-xs text-slate-400">No simulated orders placed yet.</p>
            )}
          </div>
        )}

        {bottomTab === 'journal' && (
          <div className="mt-5 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <form onSubmit={handleJournalSubmit} className="space-y-3 rounded-lg border border-slate-800 bg-[#0B111E] p-4 lg:col-span-5">
              <div className="flex items-center gap-2 text-blue-400">
                <BookMarked className="h-4 w-4" aria-hidden="true" />
                <h3 className="text-sm font-semibold text-white">Log Trade Reflection (+35 XP)</h3>
              </div>
              <div>
                <label htmlFor="jrn-thesis" className="block text-xs text-slate-300">
                  Why did I enter {activeStock.symbol}? (Thesis)
                </label>
                <textarea
                  id="jrn-thesis"
                  required
                  rows={2}
                  value={journalThesis}
                  onChange={(e) => setJournalThesis(e.target.value)}
                  placeholder="e.g., Strong ROE and pullback to 20-period average..."
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-[#11192B] px-3 py-2 text-xs text-white focus:border-blue-500 focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="jrn-exp" className="block text-xs text-slate-300">
                    Expectation / Target
                  </label>
                  <input
                    id="jrn-exp"
                    type="text"
                    value={journalExpectation}
                    onChange={(e) => setJournalExpectation(e.target.value)}
                    placeholder="Hold 2 weeks for +5%"
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-[#11192B] px-3 py-2 text-xs text-white"
                  />
                </div>
                <div>
                  <label htmlFor="jrn-emo" className="block text-xs text-slate-300">
                    Emotional State
                  </label>
                  <select
                    id="jrn-emo"
                    value={journalEmotion}
                    onChange={(e) => setJournalEmotion(e.target.value as typeof journalEmotion)}
                    className="mt-1 w-full rounded-lg border border-slate-700 bg-[#11192B] px-3 py-2 text-xs text-white"
                  >
                    <option value="Calm">Calm</option>
                    <option value="Confident">Confident</option>
                    <option value="Cautious">Cautious</option>
                    <option value="FOMO">FOMO</option>
                    <option value="Anxious">Anxious</option>
                  </select>
                </div>
              </div>
              <div>
                <label htmlFor="jrn-lesson" className="block text-xs text-slate-300">
                  Mistakes / Lesson Learned
                </label>
                <input
                  id="jrn-lesson"
                  type="text"
                  value={journalLesson}
                  onChange={(e) => setJournalLesson(e.target.value)}
                  placeholder="Always set a stop-loss before entering."
                  className="mt-1 w-full rounded-lg border border-slate-700 bg-[#11192B] px-3 py-2 text-xs text-white"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-lg bg-blue-600 py-2 text-xs font-semibold text-white hover:bg-blue-500"
              >
                Save Journal Entry
              </button>
            </form>

            <div className="space-y-3 lg:col-span-7">
              {user.paperTrading.journal.length > 0 ? (
                user.paperTrading.journal.map((entry) => (
                  <div key={entry.id} className="rounded-lg border border-slate-800 bg-[#0B111E] p-4">
                    <p className="text-xs text-slate-400">
                      {entry.symbol} · {entry.side} · State: {entry.emotion} · {entry.createdAt.slice(0, 10)}
                    </p>
                    <p className="mt-1.5 text-sm font-medium text-white">{entry.thesis}</p>
                    {entry.expectation && (
                      <p className="mt-1 text-xs text-slate-300">Expectation: {entry.expectation}</p>
                    )}
                    {entry.lessonLearned && (
                      <p className="mt-1 text-xs text-emerald-400">Lesson: {entry.lessonLearned}</p>
                    )}
                  </div>
                ))
              ) : (
                <p className="py-8 text-center text-xs text-slate-400">
                  Your trading journal is empty. Recording why you take trades builds long-term discipline.
                </p>
              )}
            </div>
          </div>
        )}

        {bottomTab === 'benchmark' && (
          <div className="mt-5 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-lg border border-slate-800 bg-[#0B111E] p-5">
              <h3 className="text-sm font-semibold text-white">Portfolio vs. NIFTY50 Virtual Index</h3>
              <div className="mt-4 space-y-4">
                <div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300">Your Simulated Portfolio</span>
                    <span className="font-mono text-white tabular-nums">{portfolio.totalReturnPct}%</span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full rounded bg-slate-800">
                    <div
                      className={`h-full rounded ${portfolio.totalReturnPct >= 0 ? 'bg-blue-500' : 'bg-red-500'}`}
                      style={{ width: `${Math.min(100, Math.max(8, 50 + portfolio.totalReturnPct * 4))}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-300">NIFTY50-SIM Benchmark</span>
                    <span className="font-mono text-emerald-400 tabular-nums">
                      +{user.paperTrading.benchmarkReturnPct}%
                    </span>
                  </div>
                  <div className="mt-1.5 h-2.5 w-full rounded bg-slate-800">
                    <div
                      className="h-full rounded bg-emerald-500"
                      style={{ width: `${Math.min(100, 50 + user.paperTrading.benchmarkReturnPct * 4)}%` }}
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="rounded-lg border border-slate-800 bg-[#0B111E] p-5">
              <h3 className="text-sm font-semibold text-white">Risk &amp; Allocation Checklist</h3>
              <ul className="mt-3 space-y-2 text-xs text-slate-300">
                <li>
                  Cash Reserve Ratio:{' '}
                  <span className="font-mono text-white tabular-nums">
                    {Math.round((user.paperTrading.cash / Math.max(1, portfolio.totalPortfolioValue)) * 100)}%
                  </span>
                </li>
                <li>
                  Total Executed Orders:{' '}
                  <span className="font-mono text-white tabular-nums">{user.paperTrading.orders.length}</span>
                </li>
                <li>
                  Journal Reflection Rate:{' '}
                  <span className="font-mono text-white tabular-nums">
                    {user.paperTrading.journal.length} entries logged
                  </span>
                </li>
              </ul>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
