// ====================================
// 🛸 Terminal of UFO — Tool Definitions (Claude API)
// ====================================

import { Tool } from "../types";

export const ALL_TOOLS: Tool[] = [
  // ── Web Research ──────────────────────────────────────────────────────────
  {
    name: "web_search",
    description:
      "Search the web for current information, news, facts, or any topic. Returns titles, URLs, and snippets from search results.",
    input_schema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "The search query to look up on the web",
        },
        num_results: {
          type: "number",
          description: "Number of results to return (1-10, default: 5)",
        },
      },
      required: ["query"],
    },
  },
  {
    name: "fetch_page",
    description:
      "Fetch and extract the full text content of a specific web page URL. Use after web_search to get detailed information.",
    input_schema: {
      type: "object",
      properties: {
        url: {
          type: "string",
          description: "The full URL of the page to fetch",
        },
      },
      required: ["url"],
    },
  },
  {
    name: "search_news",
    description:
      "Search for recent news articles on a specific topic. Returns news from the past week by default.",
    input_schema: {
      type: "object",
      properties: {
        topic: {
          type: "string",
          description: "The topic or keywords to search news for",
        },
        days_back: {
          type: "number",
          description: "How many days back to search (default: 7)",
        },
      },
      required: ["topic"],
    },
  },

  // ── Crypto Analysis ────────────────────────────────────────────────────────
  {
    name: "crypto_price",
    description:
      "Get current cryptocurrency prices, market cap, 24h change, and volume. Use CoinGecko coin IDs (e.g., bitcoin, ethereum, solana).",
    input_schema: {
      type: "object",
      properties: {
        coin_ids: {
          type: "string",
          description:
            "Comma-separated CoinGecko coin IDs (e.g., 'bitcoin,ethereum,solana')",
        },
      },
      required: ["coin_ids"],
    },
  },
  {
    name: "top_coins",
    description:
      "Get the top cryptocurrencies by market cap with prices and 24h changes.",
    input_schema: {
      type: "object",
      properties: {
        limit: {
          type: "number",
          description: "Number of top coins to return (default: 20, max: 100)",
        },
      },
      required: [],
    },
  },
  {
    name: "crypto_history",
    description:
      "Get historical price data and technical analysis (SMA, trend) for a cryptocurrency.",
    input_schema: {
      type: "object",
      properties: {
        coin_id: {
          type: "string",
          description: "CoinGecko coin ID (e.g., bitcoin, ethereum)",
        },
        days: {
          type: "number",
          description: "Number of days of history (default: 30)",
        },
      },
      required: ["coin_id"],
    },
  },
  {
    name: "trending_coins",
    description:
      "Get currently trending cryptocurrencies on CoinGecko based on search volume.",
    input_schema: {
      type: "object",
      properties: {},
      required: [],
    },
  },
  {
    name: "binance_klines",
    description:
      "Get OHLCV candlestick data and technical indicators (RSI, MACD, SMA) from Binance for a trading pair.",
    input_schema: {
      type: "object",
      properties: {
        symbol: {
          type: "string",
          description: "Trading pair symbol (e.g., BTCUSDT, ETHUSDT, SOLUSDT)",
        },
        interval: {
          type: "string",
          description:
            "Candlestick interval: 1m, 5m, 15m, 1h, 4h, 1d (default: 1h)",
          enum: ["1m", "5m", "15m", "30m", "1h", "4h", "1d", "1w"],
        },
        limit: {
          type: "number",
          description: "Number of candles (default: 50, max: 500)",
        },
      },
      required: ["symbol"],
    },
  },
  {
    name: "global_market",
    description:
      "Get global cryptocurrency market data including total market cap, BTC dominance, and 24h volume.",
    input_schema: {
      type: "object",
      properties: {},
      required: [],
    },
  },

  // ── GitHub Automation ──────────────────────────────────────────────────────
  {
    name: "github_user_repos",
    description:
      "List public repositories for a GitHub user, sorted by update time, stars, or creation date.",
    input_schema: {
      type: "object",
      properties: {
        username: {
          type: "string",
          description: "GitHub username",
        },
        sort: {
          type: "string",
          description: "Sort order: updated, stars, or created (default: updated)",
          enum: ["updated", "stars", "created"],
        },
        limit: {
          type: "number",
          description: "Number of repos to return (default: 10)",
        },
      },
      required: ["username"],
    },
  },
  {
    name: "github_repo_details",
    description:
      "Get detailed information about a specific GitHub repository including stats, contributors, languages, and recent releases.",
    input_schema: {
      type: "object",
      properties: {
        owner: {
          type: "string",
          description: "Repository owner (username or org)",
        },
        repo: {
          type: "string",
          description: "Repository name",
        },
      },
      required: ["owner", "repo"],
    },
  },
  {
    name: "github_issues",
    description:
      "List issues for a GitHub repository. Filter by open, closed, or all.",
    input_schema: {
      type: "object",
      properties: {
        owner: { type: "string", description: "Repository owner" },
        repo: { type: "string", description: "Repository name" },
        state: {
          type: "string",
          description: "Issue state: open, closed, or all (default: open)",
          enum: ["open", "closed", "all"],
        },
        limit: {
          type: "number",
          description: "Number of issues (default: 10)",
        },
      },
      required: ["owner", "repo"],
    },
  },
  {
    name: "github_create_issue",
    description:
      "Create a new issue in a GitHub repository. Requires GITHUB_TOKEN with repo scope.",
    input_schema: {
      type: "object",
      properties: {
        owner: { type: "string", description: "Repository owner" },
        repo: { type: "string", description: "Repository name" },
        title: { type: "string", description: "Issue title" },
        body: {
          type: "string",
          description: "Issue body/description in Markdown",
        },
        labels: {
          type: "array",
          description: "Array of label names",
          items: { type: "string" },
        },
      },
      required: ["owner", "repo", "title", "body"],
    },
  },
  {
    name: "github_search_repos",
    description:
      "Search GitHub repositories by keywords, with optional language filter.",
    input_schema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Search keywords",
        },
        language: {
          type: "string",
          description: "Filter by programming language (optional)",
        },
        sort_by: {
          type: "string",
          description: "Sort by: stars, updated, or forks (default: stars)",
          enum: ["stars", "updated", "forks"],
        },
        limit: {
          type: "number",
          description: "Number of results (default: 10)",
        },
      },
      required: ["query"],
    },
  },
  {
    name: "github_user_profile",
    description:
      "Get a GitHub user's profile information including bio, stats, and recent public activity.",
    input_schema: {
      type: "object",
      properties: {
        username: {
          type: "string",
          description: "GitHub username",
        },
      },
      required: ["username"],
    },
  },
  {
    name: "github_pull_requests",
    description: "List pull requests for a GitHub repository.",
    input_schema: {
      type: "object",
      properties: {
        owner: { type: "string", description: "Repository owner" },
        repo: { type: "string", description: "Repository name" },
        state: {
          type: "string",
          description: "PR state: open, closed, or all (default: open)",
          enum: ["open", "closed", "all"],
        },
        limit: {
          type: "number",
          description: "Number of PRs (default: 10)",
        },
      },
      required: ["owner", "repo"],
    },
  },
];

export function getToolsByMode(mode: string): Tool[] {
  const researchTools = ["web_search", "fetch_page", "search_news"];
  const cryptoTools = [
    "crypto_price",
    "top_coins",
    "crypto_history",
    "trending_coins",
    "binance_klines",
    "global_market",
  ];
  const githubTools = [
    "github_user_repos",
    "github_repo_details",
    "github_issues",
    "github_create_issue",
    "github_search_repos",
    "github_user_profile",
    "github_pull_requests",
  ];

  const toolSets: Record<string, string[]> = {
    research: researchTools,
    crypto: cryptoTools,
    github: githubTools,
    chat: [],
    auto: [
      ...researchTools,
      ...cryptoTools,
      ...githubTools,
    ],
  };

  const names = toolSets[mode] || toolSets.auto;
  return ALL_TOOLS.filter((t) => names.includes(t.name));
}
