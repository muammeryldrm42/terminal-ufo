// ====================================
// 🛸 Terminal of UFO — Display Utilities
// ====================================

import chalk from "chalk";
import figlet from "figlet";

export const colors = {
  primary: chalk.hex("#00FFD4"),
  secondary: chalk.hex("#8B5CF6"),
  accent: chalk.hex("#F59E0B"),
  success: chalk.hex("#10B981"),
  error: chalk.hex("#EF4444"),
  warning: chalk.hex("#F97316"),
  muted: chalk.hex("#6B7280"),
  white: chalk.white,
  bold: chalk.bold,
};

export function printBanner(): void {
  console.clear();
  const banner = figlet.textSync("UFO AGENT", {
    font: "ANSI Shadow",
    horizontalLayout: "default",
  });

  const lines = banner.split("\n");
  lines.forEach((line) => {
    console.log(colors.primary(line));
  });

  console.log();
  console.log(
    colors.secondary("  ") +
    colors.secondary("━".repeat(60))
  );
  console.log(
    colors.secondary("  ") +
    colors.secondary("🛸 Terminal of UFO") +
    colors.muted(" — Multi-Capability AI Agent v1.0.0")
  );
  console.log(
    colors.secondary("  ") +
    colors.muted("Web Research · Crypto Analysis · AI Chat · GitHub Ops")
  );
  console.log(
    colors.secondary("  ") +
    colors.secondary("━".repeat(60))
  );
  console.log(
    colors.secondary("  ") +
    colors.muted("by ") + colors.accent("Talons Protocol") +
    colors.muted(" | github.com/talons-protocol/terminal-of-ufo")
  );
  console.log();
}

export function printSection(title: string): void {
  console.log();
  console.log(colors.primary("┌─") + colors.primary("─".repeat(title.length + 2)) + colors.primary("─┐"));
  console.log(colors.primary("│ ") + colors.white.bold(title) + colors.primary(" │"));
  console.log(colors.primary("└─") + colors.primary("─".repeat(title.length + 2)) + colors.primary("─┘"));
}

export function printToolCall(toolName: string, input: Record<string, unknown>): void {
  console.log();
  console.log(
    colors.accent("  ⚡ ") +
    colors.accent.bold("TOOL CALL: ") +
    colors.white(toolName)
  );
  const inputStr = JSON.stringify(input, null, 2)
    .split("\n")
    .map((l) => colors.muted("     " + l))
    .join("\n");
  console.log(inputStr);
}

export function printToolResult(toolName: string, success: boolean, preview?: string): void {
  const icon = success ? "✅" : "❌";
  const color = success ? colors.success : colors.error;
  console.log(
    color(`  ${icon} `) + color.bold(toolName) + color(` — ${success ? "OK" : "FAILED"}`)
  );
  if (preview) {
    console.log(colors.muted("     " + preview.slice(0, 120) + (preview.length > 120 ? "..." : "")));
  }
}

export function printUserMessage(msg: string): void {
  console.log();
  console.log(colors.secondary.bold("  You › ") + colors.white(msg));
}

export function printAssistantMessage(msg: string): void {
  console.log();
  console.log(colors.primary.bold("  🛸 UFO › "));
  console.log();
  // Word wrap at 80 chars
  const words = msg.split(" ");
  let line = "     ";
  words.forEach((word) => {
    if (line.length + word.length + 1 > 85) {
      console.log(colors.white(line));
      line = "     " + word + " ";
    } else {
      line += word + " ";
    }
  });
  if (line.trim()) console.log(colors.white(line));
}

export function printError(msg: string): void {
  console.log();
  console.log(colors.error("  ✗ Error: ") + colors.white(msg));
}

export function printSuccess(msg: string): void {
  console.log(colors.success("  ✓ ") + colors.white(msg));
}

export function printInfo(msg: string): void {
  console.log(colors.muted("  ℹ ") + colors.muted(msg));
}

export function printThinking(): void {
  process.stdout.write(colors.accent("  ⟳ ") + colors.muted("Agent thinking"));
}

export function printDivider(): void {
  console.log(colors.muted("  " + "─".repeat(70)));
}

export function printModeMenu(): void {
  console.log(colors.white.bold("  Select Mode:"));
  console.log();
  console.log(colors.primary("  [1] ") + colors.white("🔍 Research Mode  ") + colors.muted("— Web search, news, fact-finding"));
  console.log(colors.primary("  [2] ") + colors.white("📈 Crypto Mode    ") + colors.muted("— Prices, charts, market analysis"));
  console.log(colors.primary("  [3] ") + colors.white("🤖 Chat Mode      ") + colors.muted("— General AI assistant"));
  console.log(colors.primary("  [4] ") + colors.white("🐙 GitHub Mode    ") + colors.muted("— Repos, issues, PRs, profiles"));
  console.log(colors.primary("  [5] ") + colors.white("🛸 Auto Mode      ") + colors.muted("— Agent decides the best tool"));
  console.log();
  console.log(colors.muted("  Type ") + colors.accent("exit") + colors.muted(" or ") + colors.accent("quit") + colors.muted(" to close | ") + colors.accent("/memory") + colors.muted(" to view history"));
  console.log();
}

export function formatCryptoTable(coins: Array<{
  name: string;
  symbol: string;
  current_price: number;
  price_change_percentage_24h: number;
  market_cap: number;
  market_cap_rank: number;
}>): void {
  const header = [
    colors.muted("  #   "),
    colors.muted("Name".padEnd(15)),
    colors.muted("Symbol".padEnd(8)),
    colors.muted("Price (USD)".padEnd(15)),
    colors.muted("24h Change".padEnd(12)),
    colors.muted("Market Cap"),
  ].join("");
  
  console.log(header);
  console.log(colors.muted("  " + "─".repeat(70)));

  coins.forEach((coin) => {
    const change = coin.price_change_percentage_24h || 0;
    const changeStr = (change >= 0 ? "+" : "") + change.toFixed(2) + "%";
    const changeColor = change >= 0 ? colors.success : colors.error;

    const row = [
      colors.muted(("  " + coin.market_cap_rank).slice(-4) + "  "),
      colors.white(coin.name.slice(0, 14).padEnd(15)),
      colors.muted(coin.symbol.toUpperCase().padEnd(8)),
      colors.primary(("$" + coin.current_price.toLocaleString()).padEnd(15)),
      changeColor(changeStr.padEnd(12)),
      colors.muted("$" + (coin.market_cap / 1e9).toFixed(2) + "B"),
    ].join("");

    console.log(row);
  });
}

export function formatMemoryStats(stats: {
  total: number;
  byType: Record<string, number>;
  lastUpdated: string;
}): void {
  console.log();
  printSection("Memory Stats");
  console.log(colors.muted("  Total items: ") + colors.primary(String(stats.total)));
  Object.entries(stats.byType).forEach(([type, count]) => {
    console.log(colors.muted(`  ${type}: `) + colors.accent(String(count)));
  });
  console.log(colors.muted("  Last updated: ") + colors.muted(new Date(stats.lastUpdated).toLocaleString()));
}
