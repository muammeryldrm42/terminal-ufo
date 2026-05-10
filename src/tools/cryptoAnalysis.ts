// ====================================
// 🛸 Terminal of UFO — Crypto Analysis Tool
// ====================================

import axios from "axios";
import { ToolResult, CryptoData } from "../types";

const COINGECKO_BASE = "https://api.coingecko.com/api/v3";
const BINANCE_BASE = "https://api.binance.com/api/v3";

function cgHeaders(): Record<string, string> {
  const key = process.env.COINGECKO_API_KEY;
  return key ? { "x-cg-demo-api-key": key } : {};
}

export async function getCryptoPrice(
  coinIds: string | string[]
): Promise<ToolResult> {
  try {
    const ids = Array.isArray(coinIds) ? coinIds.join(",") : coinIds;
    const response = await axios.get(`${COINGECKO_BASE}/coins/markets`, {
      headers: cgHeaders(),
      params: {
        vs_currency: "usd",
        ids,
        order: "market_cap_desc",
        per_page: 20,
        page: 1,
        sparkline: false,
        price_change_percentage: "24h,7d",
      },
      timeout: 10000,
    });

    const data: CryptoData[] = response.data;
    return { success: true, data };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return { success: false, error: `Crypto price fetch failed: ${msg}` };
  }
}

export async function getTopCoins(limit: number = 20): Promise<ToolResult> {
  try {
    const response = await axios.get(`${COINGECKO_BASE}/coins/markets`, {
      headers: cgHeaders(),
      params: {
        vs_currency: "usd",
        order: "market_cap_desc",
        per_page: limit,
        page: 1,
        sparkline: false,
        price_change_percentage: "24h,7d",
      },
      timeout: 10000,
    });

    return { success: true, data: response.data };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return { success: false, error: `Top coins fetch failed: ${msg}` };
  }
}

export async function getCryptoHistory(
  coinId: string,
  days: number = 30
): Promise<ToolResult> {
  try {
    const response = await axios.get(
      `${COINGECKO_BASE}/coins/${coinId}/market_chart`,
      {
        headers: cgHeaders(),
        params: {
          vs_currency: "usd",
          days,
          interval: days <= 1 ? "hourly" : "daily",
        },
        timeout: 10000,
      }
    );

    const prices: [number, number][] = response.data.prices;
    const volumes: [number, number][] = response.data.total_volumes;

    // Calculate simple stats
    const priceValues = prices.map((p) => p[1]);
    const high = Math.max(...priceValues);
    const low = Math.min(...priceValues);
    const current = priceValues[priceValues.length - 1];
    const start = priceValues[0];
    const change = ((current - start) / start) * 100;

    // Simple moving averages
    const sma7 = calcSMA(priceValues, 7);
    const sma30 = calcSMA(priceValues, 30);

    return {
      success: true,
      data: {
        coinId,
        days,
        current,
        high,
        low,
        change_pct: change,
        sma_7: sma7,
        sma_30: sma30,
        pricePoints: prices.slice(-10).map((p) => ({
          date: new Date(p[0]).toLocaleDateString(),
          price: p[1],
        })),
        avgVolume:
          volumes.reduce((a, v) => a + v[1], 0) / volumes.length,
      },
    };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return { success: false, error: `Crypto history failed: ${msg}` };
  }
}

export async function getTrendingCoins(): Promise<ToolResult> {
  try {
    const response = await axios.get(`${COINGECKO_BASE}/search/trending`, {
      headers: cgHeaders(),
      timeout: 10000,
    });

    const trending = response.data.coins.map(
      (c: { item: { name: string; symbol: string; market_cap_rank: number; data: { price_change_percentage_24h: { usd: number } } } }) => ({
        name: c.item.name,
        symbol: c.item.symbol,
        rank: c.item.market_cap_rank,
        change24h: c.item.data?.price_change_percentage_24h?.usd || 0,
      })
    );

    return { success: true, data: trending };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return { success: false, error: `Trending coins fetch failed: ${msg}` };
  }
}

export async function getBinanceKlines(
  symbol: string,
  interval: string = "1h",
  limit: number = 50
): Promise<ToolResult> {
  try {
    const response = await axios.get(`${BINANCE_BASE}/klines`, {
      params: { symbol: symbol.toUpperCase(), interval, limit },
      timeout: 10000,
    });

    const klines = response.data.map((k: unknown[]) => ({
      openTime: new Date(k[0] as number).toISOString(),
      open: parseFloat(k[1] as string),
      high: parseFloat(k[2] as string),
      low: parseFloat(k[3] as string),
      close: parseFloat(k[4] as string),
      volume: parseFloat(k[5] as string),
    }));

    const closes = klines.map((k: { close: number }) => k.close);
    const rsi = calcRSI(closes, 14);
    const macd = calcMACD(closes);

    return {
      success: true,
      data: {
        symbol,
        interval,
        klines: klines.slice(-10),
        indicators: {
          rsi14: rsi,
          macd: macd.macd,
          macdSignal: macd.signal,
          macdHistogram: macd.histogram,
          sma20: calcSMA(closes, 20),
          sma50: calcSMA(closes, 50),
        },
      },
    };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return { success: false, error: `Binance klines failed: ${msg}` };
  }
}

export async function getGlobalMarket(): Promise<ToolResult> {
  try {
    const response = await axios.get(`${COINGECKO_BASE}/global`, {
      headers: cgHeaders(),
      timeout: 10000,
    });

    const d = response.data.data;
    return {
      success: true,
      data: {
        activeCryptocurrencies: d.active_cryptocurrencies,
        totalMarketCap: d.total_market_cap.usd,
        totalVolume: d.total_volume.usd,
        btcDominance: d.market_cap_percentage.btc,
        ethDominance: d.market_cap_percentage.eth,
        marketCapChange24h: d.market_cap_change_percentage_24h_usd,
      },
    };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return { success: false, error: `Global market data failed: ${msg}` };
  }
}

// ── Technical Indicators ─────────────────────────────────────────────────────

function calcSMA(prices: number[], period: number): number {
  if (prices.length < period) return prices[prices.length - 1];
  const slice = prices.slice(-period);
  return slice.reduce((a, b) => a + b, 0) / period;
}

function calcRSI(prices: number[], period: number = 14): number {
  if (prices.length < period + 1) return 50;

  const changes = prices.slice(1).map((p, i) => p - prices[i]);
  const gains = changes.map((c) => (c > 0 ? c : 0));
  const losses = changes.map((c) => (c < 0 ? Math.abs(c) : 0));

  const avgGain = gains.slice(-period).reduce((a, b) => a + b, 0) / period;
  const avgLoss = losses.slice(-period).reduce((a, b) => a + b, 0) / period;

  if (avgLoss === 0) return 100;
  const rs = avgGain / avgLoss;
  return 100 - 100 / (1 + rs);
}

function calcEMA(prices: number[], period: number): number[] {
  const k = 2 / (period + 1);
  const emas: number[] = [prices[0]];
  for (let i = 1; i < prices.length; i++) {
    emas.push(prices[i] * k + emas[i - 1] * (1 - k));
  }
  return emas;
}

function calcMACD(prices: number[]): {
  macd: number;
  signal: number;
  histogram: number;
} {
  if (prices.length < 26) return { macd: 0, signal: 0, histogram: 0 };

  const ema12 = calcEMA(prices, 12);
  const ema26 = calcEMA(prices, 26);
  const macdLine = ema12.map((v, i) => v - ema26[i]);
  const signalLine = calcEMA(macdLine, 9);

  const lastMacd = macdLine[macdLine.length - 1];
  const lastSignal = signalLine[signalLine.length - 1];

  return {
    macd: lastMacd,
    signal: lastSignal,
    histogram: lastMacd - lastSignal,
  };
}
