<div align="center">

<!-- Banner / Logo Area -->
<img src="https://capsule-render.vercel.app/api?type=waving&color=gradient&customColorList=6,11,20&height=200&section=header&text=Terminal%20of%20UFO&fontSize=60&fontColor=00FFD4&animation=fadeIn&fontAlignY=38&desc=Multi-Capability%20AI%20Agent&descAlignY=60&descAlign=62" width="100%"/>

<br/>

<p align="center">
  <img src="https://img.shields.io/badge/version-1.0.0-00FFD4?style=for-the-badge&labelColor=0a0a0a" alt="Version"/>
  <img src="https://img.shields.io/badge/TypeScript-5.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white&labelColor=0a0a0a" alt="TypeScript"/>
  <img src="https://img.shields.io/badge/Claude%20API-Powered-8B5CF6?style=for-the-badge&logo=anthropic&logoColor=white&labelColor=0a0a0a" alt="Claude"/>
  <img src="https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=node.js&logoColor=white&labelColor=0a0a0a" alt="Node"/>
  <img src="https://img.shields.io/badge/License-MIT-F59E0B?style=for-the-badge&labelColor=0a0a0a" alt="MIT License"/>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Web%20Research-Active-10B981?style=for-the-badge&labelColor=0a0a0a" alt="Web Research"/>
  <img src="https://img.shields.io/badge/Crypto%20Analysis-Active-F59E0B?style=for-the-badge&labelColor=0a0a0a" alt="Crypto"/>
  <img src="https://img.shields.io/badge/GitHub%20Ops-Active-EF4444?style=for-the-badge&labelColor=0a0a0a" alt="GitHub"/>
  <img src="https://img.shields.io/badge/AI%20Chat-Active-8B5CF6?style=for-the-badge&labelColor=0a0a0a" alt="AI Chat"/>
</p>

<br/>

> **🛸 Terminal of UFO** is a production-grade, multi-capability AI agent for your terminal. It can research the web, analyze live cryptocurrency markets, automate GitHub workflows, and hold intelligent conversations — all from a single command line interface, powered by Claude AI.

<br/>

**[Getting Started](#-installation) · [Features](#-features) · [Usage](#-usage--modes) · [Configuration](#-configuration) · [Examples](#-example-sessions)**

<br/>

</div>

---

## 📖 Table of Contents

- [What is Terminal of UFO?](#-what-is-terminal-of-ufo)
- [Features](#-features)
- [Architecture](#-architecture)
- [Installation](#-installation)
- [Configuration](#-configuration)
- [Usage & Modes](#-usage--modes)
- [Tool Reference](#-tool-reference)
- [Example Sessions](#-example-sessions)
- [Commands Reference](#-commands-reference)
- [Advanced Usage](#-advanced-usage)
- [Memory System](#-memory-system)
- [Building & Deployment](#-building--deployment)
- [FAQ](#-faq)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🛸 What is Terminal of UFO?

**Terminal of UFO** is not just another chatbot wrapper. It is a **full agentic system** — meaning it doesn't just respond to questions, it **actively uses tools** to gather real-time information and complete tasks autonomously.

When you ask "What is the price of Bitcoin and is it a good time to buy?", UFO Agent will:

1. 📡 **Call the Binance API** to get live OHLCV data
2. 📊 **Calculate RSI, MACD, and moving averages** in real time
3. 🌐 **Search recent crypto news** for market sentiment
4. 🧠 **Synthesize everything** through Claude AI for a reasoned analysis

This is fundamentally different from asking ChatGPT — every answer is grounded in **live, real data**.

### Why "Terminal of UFO"?

Because it comes out of nowhere, knows everything, and operates on a level you didn't expect. 👽

---

## ✨ Features

### 🔍 Web Research Engine
- **Real-time web search** via Serper API (Google results) or DuckDuckGo fallback
- **Full page content extraction** — fetch and parse any URL, stripping ads and boilerplate
- **News search** via NewsAPI with configurable time range
- **Multi-source synthesis** — chain search → fetch for deep research

### 📈 Cryptocurrency Analysis
- **Live prices** from CoinGecko for any coin (16,000+ supported)
- **Technical indicators** calculated from Binance data:
  - RSI (Relative Strength Index)
  - MACD (Moving Average Convergence Divergence)
  - SMA 20/50 (Simple Moving Averages)
- **Historical price charts** with trend analysis
- **Global market overview** — total market cap, BTC dominance, 24h volume
- **Trending coins** — what's hot right now on CoinGecko
- **Candlestick data** — OHLCV with configurable intervals (1m to 1w)

### 🐙 GitHub Automation
- **Repository analysis** — stars, forks, languages, contributors, releases
- **Issue management** — list, filter, and create issues
- **Pull request tracking** — open/closed PR status
- **User profile analysis** — repo count, followers, recent activity
- **Repository search** — find repos by keyword, language, stars
- **No GitHub token required** for read operations (public repos)

### 🤖 AI Assistant (Chat Mode)
- Full conversational AI powered by Claude claude-opus-4-5
- Persistent conversation history within a session
- Code review, technical explanations, brainstorming
- Remembers context from earlier in the conversation

### 🧠 Memory System
- **Cross-session memory** — agent remembers past queries and results
- Stored locally in `.ufo_memory.json`
- Auto-injects relevant past context into new queries
- Searchable history with `/memory` command

### 🎨 Beautiful Terminal UI
- Custom ASCII banner with `figlet`
- Color-coded output with `chalk`
- Real-time tool call visualization
- Structured crypto tables and data displays

---

## 🏗 Architecture

```
terminal-of-ufo/
├── src/
│   ├── index.ts              # CLI entry point, readline loop
│   ├── agents/
│   │   └── ufoAgent.ts       # Core agent engine (tool loop, Claude API)
│   ├── tools/
│   │   ├── definitions.ts    # Tool schemas for Claude API
│   │   ├── webResearch.ts    # Web search, page fetch, news
│   │   ├── cryptoAnalysis.ts # CoinGecko, Binance, technical indicators
│   │   └── githubAutomation.ts # GitHub REST API integration
│   ├── utils/
│   │   ├── display.ts        # Terminal UI, colors, tables, formatting
│   │   └── memory.ts         # Persistent memory manager
│   └── types/
│       └── index.ts          # TypeScript type definitions
├── .env.example              # Environment configuration template
├── package.json
├── tsconfig.json
└── README.md
```

### How the Agent Loop Works

```
User Input
    │
    ▼
Claude API (with tool definitions)
    │
    ├── If tool_use → Execute Tool → Return result → Back to Claude
    │                    │
    │                    ├── webSearch()
    │                    ├── getCryptoPrice()
    │                    ├── getRepoDetails()
    │                    └── ... (17 total tools)
    │
    └── If end_turn → Format & Display Response
                            │
                            ▼
                      Save to Memory
```

The agent uses the **tool use loop pattern** — Claude decides which tools to call, the agent executes them, returns results, and Claude continues reasoning until it has enough information to give a final answer. This can involve multiple tool calls in a single query.

---

## 📦 Installation

### Prerequisites

- **Node.js 18+** ([download](https://nodejs.org/))
- **npm** or **yarn**
- **Anthropic API Key** ([get yours here](https://console.anthropic.com/))

### Step 1 — Clone the Repository

```bash
git clone https://github.com/talons-protocol/terminal-of-ufo.git
cd terminal-of-ufo
```

### Step 2 — Install Dependencies

```bash
npm install
```

### Step 3 — Configure Environment

```bash
cp .env.example .env
```

Open `.env` and add your API keys:

```bash
# Required
ANTHROPIC_API_KEY=sk-ant-...your-key-here...

# Optional — enhances functionality
GITHUB_TOKEN=ghp_...
COINGECKO_API_KEY=CG-...
NEWS_API_KEY=...
SERPER_API_KEY=...
```

> **Note:** The agent works with only `ANTHROPIC_API_KEY`. Other keys unlock additional features but are not required.

### Step 4 — Run

```bash
# Development mode (recommended)
npm run dev

# Or build and run production
npm run build
npm start
```

---

## ⚙️ Configuration

All configuration is managed through the `.env` file:

| Variable | Required | Default | Description |
|---|---|---|---|
| `ANTHROPIC_API_KEY` | ✅ Yes | — | Your Anthropic API key |
| `GITHUB_TOKEN` | Optional | — | GitHub PAT for write operations (create issues) |
| `GITHUB_USERNAME` | Optional | — | Your username for default context |
| `COINGECKO_API_KEY` | Optional | — | CoinGecko API key (free tier works without) |
| `NEWS_API_KEY` | Optional | — | NewsAPI key for news search |
| `SERPER_API_KEY` | Optional | — | Serper key for Google Search results |
| `AGENT_MODEL` | Optional | `claude-opus-4-5` | Claude model to use |
| `MAX_TOKENS` | Optional | `4096` | Max response tokens |
| `MAX_ITERATIONS` | Optional | `10` | Max tool-use iterations per query |
| `TEMPERATURE` | Optional | `0.7` | Model temperature (0.0–1.0) |
| `ENABLE_MEMORY` | Optional | `true` | Enable persistent memory |
| `MEMORY_FILE` | Optional | `.ufo_memory.json` | Memory storage file path |
| `MAX_MEMORY_ITEMS` | Optional | `50` | Max items to store in memory |

### Getting API Keys

**Anthropic API Key** (required)
1. Visit [console.anthropic.com](https://console.anthropic.com/)
2. Create an account or log in
3. Navigate to API Keys → Create Key

**GitHub Token** (for write operations)
1. Go to [github.com/settings/tokens](https://github.com/settings/tokens)
2. Generate new token (classic)
3. Select scopes: `repo`, `read:user`

**CoinGecko API** (higher rate limits)
1. Visit [coingecko.com/en/api](https://www.coingecko.com/en/api)
2. Sign up for Demo API (free)

**NewsAPI** (news search)
1. Visit [newsapi.org](https://newsapi.org/)
2. Get free developer key (100 req/day)

**Serper API** (Google Search)
1. Visit [serper.dev](https://serper.dev/)
2. Get free key (2500 free searches)

---

## 🎮 Usage & Modes

Launch the agent and you'll see the mode selection menu:

```
  Select Mode:

  [1] 🔍 Research Mode  — Web search, news, fact-finding
  [2] 📈 Crypto Mode    — Prices, charts, market analysis
  [3] 🤖 Chat Mode      — General AI assistant
  [4] 🐙 GitHub Mode    — Repos, issues, PRs, profiles
  [5] 🛸 Auto Mode      — Agent decides the best tool
```

### Switching Modes

You can switch modes at any time:

```bash
# Type the number to switch
[🛸 Auto] › 2          # Switch to Crypto mode
[📈 Crypto] › 1        # Switch to Research mode

# Or use @ prefix for one-off queries
[🛸 Auto] › @crypto What is the Bitcoin RSI right now?
[🛸 Auto] › @github Show me repos for torvalds
[🛸 Auto] › @research What happened in AI news this week?
```

### Launch with Specific Mode

```bash
# Start directly in a mode via CLI flag
npm run dev -- --mode crypto
npm run dev -- --mode research
npm run dev -- --mode github
npm run dev -- --mode chat

# Or use the script shortcuts
npm run crypto
npm run research
npm run github
npm run chat
```

---

## 🔧 Tool Reference

### Web Research Tools

| Tool | Description | Example Query |
|---|---|---|
| `web_search` | Google/DDG search | "What is quantum computing?" |
| `fetch_page` | Full page content | "Summarize https://example.com" |
| `search_news` | Recent news articles | "AI news from the past week" |

### Crypto Analysis Tools

| Tool | Data Source | Example Query |
|---|---|---|
| `crypto_price` | CoinGecko | "Price of ETH, SOL, and AVAX" |
| `top_coins` | CoinGecko | "Top 20 coins by market cap" |
| `crypto_history` | CoinGecko | "Bitcoin 30 day price history" |
| `trending_coins` | CoinGecko | "What coins are trending?" |
| `binance_klines` | Binance | "BTCUSDT 4h RSI and MACD" |
| `global_market` | CoinGecko | "Total crypto market cap" |

### GitHub Tools

| Tool | Requires Token | Example Query |
|---|---|---|
| `github_user_repos` | No | "Show repos for vercel" |
| `github_repo_details` | No | "Analyze facebook/react" |
| `github_issues` | No | "Open issues on microsoft/vscode" |
| `github_create_issue` | ✅ Yes | "Create issue: Fix login bug" |
| `github_search_repos` | No | "Find TypeScript AI repos" |
| `github_user_profile` | No | "Profile of torvalds" |
| `github_pull_requests` | No | "PRs on vercel/next.js" |

---

## 💡 Example Sessions

### Research Mode Example

```
[🔍 Research] › What are the latest breakthroughs in fusion energy?

  ⚡ TOOL CALL: web_search
  { "query": "fusion energy breakthroughs 2024 2025", "num_results": 5 }

  ✅ web_search — OK
     [{"title": "NIF achieves ignition milestone...", ...}]

  ⚡ TOOL CALL: fetch_page
  { "url": "https://..." }

  ✅ fetch_page — OK

  🛸 UFO ›

  Here's what's happening in fusion energy right now:

  **National Ignition Facility (NIF)** — In late 2022, NIF achieved fusion
  ignition for the first time in history, producing more energy from fusion
  reactions than the laser energy used to trigger them. Follow-up experiments
  have repeated and improved this result...

  [continues with detailed, sourced analysis]
```

### Crypto Mode Example

```
[📈 Crypto] › Is Ethereum a good buy right now? Give me a full technical analysis.

  ⚡ TOOL CALL: crypto_price
  { "coin_ids": "ethereum" }

  ✅ crypto_price — OK  ($3,842.21, +2.4% 24h)

  ⚡ TOOL CALL: binance_klines
  { "symbol": "ETHUSDT", "interval": "4h", "limit": 50 }

  ✅ binance_klines — OK

  ⚡ TOOL CALL: search_news
  { "topic": "Ethereum ETF institutional buying 2025" }

  ✅ search_news — OK

  🛸 UFO ›

  ## Ethereum Technical Analysis

  **Current Price:** $3,842.21 (+2.4% in 24h)

  ### Technical Indicators (4h chart)
  | Indicator | Value | Signal |
  |-----------|-------|--------|
  | RSI (14)  | 58.3  | Neutral / Slightly Bullish |
  | MACD      | +12.4 | Bullish (above signal line) |
  | SMA 20    | $3,710 | Price above → Bullish |
  | SMA 50    | $3,520 | Price above → Bullish |

  ### Analysis
  ETH is in a mild uptrend with RSI at 58 — not overbought yet (would be >70).
  MACD is positive and above the signal line, suggesting buying momentum...

  ⚠️ This is not financial advice. Always do your own research.
```

### GitHub Mode Example

```
[🐙 GitHub] › Analyze the microsoft/typescript repository

  ⚡ TOOL CALL: github_repo_details
  { "owner": "microsoft", "repo": "TypeScript" }

  ✅ github_repo_details — OK

  ⚡ TOOL CALL: github_issues
  { "owner": "microsoft", "repo": "TypeScript", "state": "open", "limit": 5 }

  ✅ github_issues — OK

  🛸 UFO ›

  ## microsoft/TypeScript — Repository Analysis

  **Overview**
  - ⭐ Stars: 101,847
  - 🍴 Forks: 12,631
  - 🐛 Open Issues: 5,842
  - 💻 Primary Language: TypeScript
  - 📅 Last Updated: 2 days ago

  **Top Contributors**
  1. @ahejlsberg — 3,241 commits (language designer)
  2. @weswigham — 2,876 commits
  3. @rbuckton — 1,943 commits

  **Language Breakdown**
  - TypeScript: 94.2%
  - JavaScript: 4.1%
  - Other: 1.7%

  **Recent Releases**
  - v5.5.0 (2 months ago)
  - v5.4.5 (4 months ago)

  **Assessment:** Extremely active project with multiple commits per day.
  High issue count is expected for a language compiler. Healthy fork ratio...
```

---

## 📋 Commands Reference

| Command | Description |
|---|---|
| `1` through `5` | Switch mode (Research/Crypto/Chat/GitHub/Auto) |
| `/help` | Show mode menu and help |
| `/status` | Show agent configuration and stats |
| `/memory` | Display memory statistics |
| `/clear` | Clear conversation history |
| `/forget` | Wipe all persistent memory |
| `/mode` | Show mode selection menu |
| `@research <query>` | One-off research query from any mode |
| `@crypto <query>` | One-off crypto query from any mode |
| `@github <query>` | One-off GitHub query from any mode |
| `@chat <query>` | One-off chat query from any mode |
| `exit` / `quit` / `q` | Exit the agent |

---

## 🚀 Advanced Usage

### Running Without Interactive Mode

While UFO Agent is primarily interactive, you can pipe input:

```bash
echo "What is the Bitcoin price?" | npm run dev -- --mode crypto
```

### Using as a Module

You can import the agent into your own TypeScript projects:

```typescript
import { UFOAgent } from "./src/agents/ufoAgent";
import "dotenv/config";

const agent = new UFOAgent("crypto");

async function analyzeMarket() {
  const response = await agent.run("What are the top 5 coins by market cap right now?");
  console.log(response);
}

analyzeMarket();
```

### Chaining Queries

The agent maintains conversation history within a session, so you can chain queries:

```
[🛸 Auto] › What is the market cap of Ethereum?
[🛸 Auto] › How does that compare to Bitcoin?
[🛸 Auto] › What about 6 months ago?
```

Each query builds on the previous context.

### Custom System Prompts

You can modify the system prompts in `src/agents/ufoAgent.ts` to customize agent behavior for your use case.

---

## 🧠 Memory System

UFO Agent includes a persistent memory system that survives between sessions.

### How It Works

1. After each query, a summary is saved to `.ufo_memory.json`
2. When you send a new query, relevant past memories are automatically injected as context
3. The agent can reference past research, prices checked, or repos analyzed

### Memory Commands

```bash
/memory       # View memory statistics
/forget       # Clear all memory
```

### Memory File Structure

```json
{
  "items": [
    {
      "id": "a3f2c1b4",
      "timestamp": "2025-01-15T10:30:00Z",
      "type": "crypto",
      "query": "What is Bitcoin's RSI?",
      "summary": "Bitcoin RSI was 62 on 4h chart, MACD bullish...",
      "tags": ["crypto", "bitcoin"]
    }
  ],
  "lastUpdated": "2025-01-15T10:30:00Z"
}
```

### Disabling Memory

```bash
# In .env
ENABLE_MEMORY=false
```

---

## 🏗 Building & Deployment

### Build for Production

```bash
npm run build
```

This compiles TypeScript to `dist/` directory.

```bash
# Run compiled version
npm start
# or
node dist/index.js
```

### Running on a Server (GCP / VPS)

```bash
# Install PM2 globally
npm install -g pm2

# Build first
npm run build

# Start with PM2 (non-interactive mode not recommended for CLI agent)
# Better to run inside a screen/tmux session:
screen -S ufo-agent
node dist/index.js
# Ctrl+A, D to detach
```

### Docker (Optional)

```dockerfile
FROM node:20-alpine
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build
ENV ANTHROPIC_API_KEY=""
CMD ["node", "dist/index.js"]
```

---

## ❓ FAQ

**Q: Do I need all the API keys?**
A: No. Only `ANTHROPIC_API_KEY` is required. The agent works without other keys using free fallbacks (DuckDuckGo for search, public CoinGecko endpoints for crypto).

**Q: How much does it cost to run?**
A: Depends on usage. Claude claude-opus-4-5 is priced at $15/MTok input and $75/MTok output. A typical conversation turn costs ~$0.01–$0.05. Light usage costs pennies per day.

**Q: Can I use Claude Haiku for cheaper operation?**
A: Yes! Set `AGENT_MODEL=claude-haiku-4-5` in `.env` for 10x lower cost with slightly reduced quality.

**Q: Does it work on Windows?**
A: Yes, with Node.js 18+ installed. The terminal colors may display differently in some Windows terminals. Use Windows Terminal or WSL for best results.

**Q: Can I create GitHub issues with it?**
A: Yes, with a GitHub Personal Access Token set as `GITHUB_TOKEN` with `repo` scope.

**Q: Is my data private?**
A: Your queries are sent to the Anthropic API (Claude). Memory is stored locally on your machine. No data is sent to Talons Protocol or any third party.

**Q: How many tools can it use in one query?**
A: Up to `MAX_ITERATIONS` (default 10) tool calls per query. Complex research queries may use 3–6 tools.

---

## 🤝 Contributing

Contributions are welcome! Here's how:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/new-tool`)
3. Make your changes
4. Ensure TypeScript compiles (`npm run build`)
5. Submit a Pull Request

### Ideas for Contributions

- [ ] Twitter/X sentiment analysis tool
- [ ] Portfolio tracker tool
- [ ] On-chain data tools (Etherscan, Solscan)
- [ ] Discord webhook notifications
- [ ] Export reports to PDF/Markdown files
- [ ] Web UI dashboard (Next.js)
- [ ] Voice input support

---

## 📄 License

MIT License — see [LICENSE](./LICENSE) for details.

---

<div align="center">

<br/>

**Built with 🛸 by [Talons Protocol](https://github.com/talons-protocol)**

<br/>

<img src="https://img.shields.io/badge/Powered%20by-Anthropic%20Claude-8B5CF6?style=for-the-badge&logo=anthropic&logoColor=white&labelColor=0a0a0a"/>
&nbsp;
<img src="https://img.shields.io/badge/Data%20from-CoinGecko%20%7C%20Binance%20%7C%20GitHub-00FFD4?style=for-the-badge&labelColor=0a0a0a"/>

<br/><br/>

*"The truth is out there. So is the data."* 👽

<br/>

<img src="https://capsule-render.vercel.app/api?type=waving&color=gradient&customColorList=6,11,20&height=100&section=footer" width="100%"/>

</div>
