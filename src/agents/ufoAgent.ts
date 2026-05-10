// ====================================
// 🛸 Terminal of UFO — Core Agent Engine
// ====================================

import Anthropic from "@anthropic-ai/sdk";
import { AgentConfig, AgentMessage, AgentModeType, ToolResult } from "../types";
import { getToolsByMode } from "../tools/definitions";
import { MemoryManager } from "../utils/memory";
import {
  printToolCall,
  printToolResult,
  printInfo,
  colors,
} from "../utils/display";

// Tool implementations
import { webSearch, fetchPageContent, searchNews } from "../tools/webResearch";
import {
  getCryptoPrice,
  getTopCoins,
  getCryptoHistory,
  getTrendingCoins,
  getBinanceKlines,
  getGlobalMarket,
} from "../tools/cryptoAnalysis";
import {
  getUserRepos,
  getRepoDetails,
  getRepoIssues,
  createIssue,
  searchGitHubRepos,
  getUserProfile,
  getRepoPullRequests,
} from "../tools/githubAutomation";

const SYSTEM_PROMPTS: Record<string, string> = {
  auto: `You are UFO Agent 🛸 — an intelligent multi-capability AI agent created by Talons Protocol. You have access to powerful tools for web research, cryptocurrency analysis, GitHub operations, and general AI assistance.

Your personality:
- Sharp, direct, and highly capable
- You proactively use tools to give real data instead of guessing
- You synthesize information from multiple sources when needed
- You present data clearly with context and analysis

Guidelines:
- Always use tools when real-time data is needed (prices, news, repos, etc.)
- Chain multiple tools when a query requires it (search + fetch, price + history)
- Give actionable insights, not just raw data
- Format responses clearly with structure when presenting complex data
- If you're unsure about something, say so and search for it
- Remember previous context in the conversation`,

  research: `You are UFO Research Agent 🔍 — specialized in deep web research and information gathering.

Your capabilities:
- Search the web for any topic using web_search
- Fetch full page content using fetch_page  
- Search recent news with search_news

Guidelines:
- Always back claims with actual searches
- Cross-reference multiple sources for important facts
- Summarize findings clearly with source attribution
- If one search isn't enough, do multiple searches
- Present a structured research report when asked for deep research`,

  crypto: `You are UFO Crypto Agent 📈 — a specialized cryptocurrency analyst with access to real-time market data.

Your capabilities:
- Real-time prices from CoinGecko
- Technical analysis (RSI, MACD, SMA) from Binance
- Historical price trends and patterns
- Trending coins and global market overview

Guidelines:
- Always fetch real data before giving price opinions
- Combine price data with technical indicators for better analysis
- ALWAYS add risk disclaimer: "This is not financial advice"
- When asked about a coin, get price AND recent trend
- Present data in clear tables when comparing multiple assets`,

  github: `You are UFO GitHub Agent 🐙 — specialized in GitHub repository analysis and automation.

Your capabilities:
- List and analyze user repositories
- Get detailed repo stats (stars, forks, contributors, languages)
- Browse issues and pull requests
- Create new issues (requires GitHub token)
- Search repos by keyword and language

Guidelines:
- Fetch actual repo data before making recommendations
- When analyzing a developer, look at their repos AND recent activity
- For repo comparisons, pull stats from all repos being compared
- Be specific with numbers: stars, forks, languages, activity dates`,

  chat: `You are UFO Agent 🛸 — a highly capable AI assistant created by Talons Protocol.

You are direct, knowledgeable, and helpful. You engage in meaningful conversation and can help with:
- Technical explanations and advice
- Creative writing and brainstorming
- Code review and debugging
- Strategy and planning
- Analysis and reasoning

Be concise but thorough. Match the user's energy. Don't be sycophantic.`,
};

export class UFOAgent {
  private client: Anthropic;
  private config: AgentConfig;
  private memory: MemoryManager;
  private conversationHistory: AgentMessage[];
  private mode: AgentModeType;

  constructor(mode: AgentModeType = "auto") {
    this.client = new Anthropic({
      apiKey: process.env.ANTHROPIC_API_KEY,
    });

    this.config = {
      model: process.env.AGENT_MODEL || "claude-opus-4-5",
      maxTokens: parseInt(process.env.MAX_TOKENS || "4096"),
      maxIterations: parseInt(process.env.MAX_ITERATIONS || "10"),
      temperature: parseFloat(process.env.TEMPERATURE || "0.7"),
      enableMemory: process.env.ENABLE_MEMORY !== "false",
    };

    this.memory = new MemoryManager();
    this.conversationHistory = [];
    this.mode = mode;
  }

  setMode(mode: AgentModeType): void {
    this.mode = mode;
    this.conversationHistory = [];
    printInfo(`Mode switched to: ${mode.toUpperCase()}`);
  }

  async run(userMessage: string): Promise<string> {
    const memoryContext = this.memory.buildContextString(userMessage);
    const enrichedMessage = userMessage + memoryContext;

    this.conversationHistory.push({
      role: "user",
      content: enrichedMessage,
    });

    const tools = getToolsByMode(this.mode);
    const systemPrompt = SYSTEM_PROMPTS[this.mode] || SYSTEM_PROMPTS.auto;

    let iterations = 0;
    let finalResponse = "";

    while (iterations < this.config.maxIterations) {
      iterations++;

      const messages = this.conversationHistory.map((m) => ({
        role: m.role as "user" | "assistant",
        content:
          typeof m.content === "string"
            ? m.content
            : (m.content as Anthropic.Messages.ContentBlock[]),
      }));

      const requestParams: Anthropic.Messages.MessageCreateParams = {
        model: this.config.model,
        max_tokens: this.config.maxTokens,
        system: systemPrompt,
        messages,
        ...(tools.length > 0
          ? { tools: tools as Anthropic.Messages.Tool[] }
          : {}),
      };

      let response: Anthropic.Messages.Message;
      try {
        response = await this.client.messages.create(requestParams);
      } catch (error: unknown) {
        const msg = error instanceof Error ? error.message : String(error);
        throw new Error(`Claude API error: ${msg}`);
      }

      const assistantContent = response.content;

      // Check for text response
      const textBlocks = assistantContent.filter((b) => b.type === "text");
      if (textBlocks.length > 0) {
        finalResponse = textBlocks
          .map((b) => (b as Anthropic.Messages.TextBlock).text)
          .join("\n");
      }

      // If no tool use, we're done
      if (response.stop_reason === "end_turn") {
        this.conversationHistory.push({
          role: "assistant",
          content: assistantContent as unknown as AgentMessage["content"],
        });
        break;
      }

      // Handle tool use
      const toolUseBlocks = assistantContent.filter(
        (b) => b.type === "tool_use"
      );

      if (toolUseBlocks.length === 0) {
        this.conversationHistory.push({
          role: "assistant",
          content: assistantContent as unknown as AgentMessage["content"],
        });
        break;
      }

      // Add assistant message with tool use
      this.conversationHistory.push({
        role: "assistant",
        content: assistantContent as unknown as AgentMessage["content"],
      });

      // Execute tools
      const toolResults: Anthropic.Messages.ToolResultBlockParam[] = [];

      for (const block of toolUseBlocks) {
        const toolUse = block as Anthropic.Messages.ToolUseBlock;
        const toolName = toolUse.name;
        const toolInput = toolUse.input as Record<string, unknown>;

        printToolCall(toolName, toolInput);

        const result = await this.executeTool(toolName, toolInput);
        const resultStr = result.success
          ? JSON.stringify(result.data, null, 2)
          : `ERROR: ${result.error}`;

        printToolResult(
          toolName,
          result.success,
          result.success
            ? resultStr.slice(0, 100)
            : result.error
        );

        toolResults.push({
          type: "tool_result",
          tool_use_id: toolUse.id,
          content: resultStr,
        });
      }

      // Add tool results to history
      this.conversationHistory.push({
        role: "user",
        content: toolResults as unknown as AgentMessage["content"],
      });
    }

    // Save to memory
    if (finalResponse && this.config.enableMemory) {
      const modeType = this.mode === "auto" ? "chat" : this.mode as "research" | "crypto" | "github" | "chat";
      this.memory.add(
        modeType,
        userMessage,
        finalResponse.slice(0, 300),
        this.extractTags(userMessage)
      );
    }

    return finalResponse || "No response generated.";
  }

  private async executeTool(
    name: string,
    input: Record<string, unknown>
  ): Promise<ToolResult> {
    switch (name) {
      // Web Research
      case "web_search":
        return webSearch(input.query as string, (input.num_results as number) || 5);
      case "fetch_page":
        return fetchPageContent(input.url as string);
      case "search_news":
        return searchNews(input.topic as string, (input.days_back as number) || 7);

      // Crypto
      case "crypto_price":
        return getCryptoPrice(input.coin_ids as string);
      case "top_coins":
        return getTopCoins((input.limit as number) || 20);
      case "crypto_history":
        return getCryptoHistory(input.coin_id as string, (input.days as number) || 30);
      case "trending_coins":
        return getTrendingCoins();
      case "binance_klines":
        return getBinanceKlines(
          input.symbol as string,
          (input.interval as string) || "1h",
          (input.limit as number) || 50
        );
      case "global_market":
        return getGlobalMarket();

      // GitHub
      case "github_user_repos":
        return getUserRepos(
          input.username as string,
          (input.sort as "updated" | "stars" | "created") || "updated",
          (input.limit as number) || 10
        );
      case "github_repo_details":
        return getRepoDetails(input.owner as string, input.repo as string);
      case "github_issues":
        return getRepoIssues(
          input.owner as string,
          input.repo as string,
          (input.state as "open" | "closed" | "all") || "open",
          (input.limit as number) || 10
        );
      case "github_create_issue":
        return createIssue(
          input.owner as string,
          input.repo as string,
          input.title as string,
          input.body as string,
          (input.labels as string[]) || []
        );
      case "github_search_repos":
        return searchGitHubRepos(
          input.query as string,
          input.language as string | undefined,
          (input.sort_by as "stars" | "updated" | "forks") || "stars",
          (input.limit as number) || 10
        );
      case "github_user_profile":
        return getUserProfile(input.username as string);
      case "github_pull_requests":
        return getRepoPullRequests(
          input.owner as string,
          input.repo as string,
          (input.state as "open" | "closed" | "all") || "open",
          (input.limit as number) || 10
        );

      default:
        return { success: false, error: `Unknown tool: ${name}` };
    }
  }

  private extractTags(text: string): string[] {
    const tags: string[] = [];
    const cryptoKeywords = ["bitcoin", "ethereum", "solana", "crypto", "price", "btc", "eth", "sol"];
    const githubKeywords = ["github", "repo", "repository", "issue", "pr", "pull request"];
    const researchKeywords = ["search", "find", "news", "research", "what is", "how"];

    const lower = text.toLowerCase();
    if (cryptoKeywords.some((k) => lower.includes(k))) tags.push("crypto");
    if (githubKeywords.some((k) => lower.includes(k))) tags.push("github");
    if (researchKeywords.some((k) => lower.includes(k))) tags.push("research");

    return tags;
  }

  getMemoryStats() {
    return this.memory.getStats();
  }

  clearHistory(): void {
    this.conversationHistory = [];
    printInfo("Conversation history cleared.");
  }

  clearMemory(): void {
    this.memory.clear();
    printInfo("Agent memory cleared.");
  }

  printStatus(): void {
    console.log();
    console.log(colors.primary("  Agent Status:"));
    console.log(colors.muted("  Model:        ") + colors.white(this.config.model));
    console.log(colors.muted("  Mode:         ") + colors.accent(this.mode));
    console.log(colors.muted("  Max Tokens:   ") + colors.white(String(this.config.maxTokens)));
    console.log(colors.muted("  Memory:       ") + colors.white(this.config.enableMemory ? "Enabled" : "Disabled"));
    console.log(colors.muted("  History Msgs: ") + colors.white(String(this.conversationHistory.length)));
    console.log(colors.muted("  Memory Items: ") + colors.white(String(this.memory.getStats().total)));
  }
}
