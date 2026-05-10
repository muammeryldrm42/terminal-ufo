// ====================================
// 🛸 Terminal of UFO — Main Entry Point
// ====================================

import "dotenv/config";
import * as readline from "readline";
import { program } from "commander";
import { UFOAgent } from "./agents/ufoAgent";
import { AgentModeType } from "./types";
import {
  printBanner,
  printModeMenu,
  printUserMessage,
  printAssistantMessage,
  printError,
  printSuccess,
  printInfo,
  printDivider,
  printThinking,
  formatMemoryStats,
  colors,
} from "./utils/display";

// ── CLI Setup ──────────────────────────────────────────────────────────────

program
  .name("ufo-agent")
  .description("🛸 Terminal of UFO — Multi-Capability AI Agent")
  .version("1.0.0")
  .option("-m, --mode <mode>", "Agent mode: auto|research|crypto|github|chat", "auto")
  .option("--no-banner", "Skip the ASCII banner")
  .parse(process.argv);

const opts = program.opts();

// ── Validate API Key ───────────────────────────────────────────────────────

if (!process.env.ANTHROPIC_API_KEY) {
  console.error(
    "\n❌ Error: ANTHROPIC_API_KEY not set in environment.\n" +
    "   Copy .env.example to .env and add your API key.\n" +
    "   Get yours at: https://console.anthropic.com/\n"
  );
  process.exit(1);
}

// ── Mode Selection ─────────────────────────────────────────────────────────

const MODE_MAP: Record<string, AgentModeType> = {
  "1": "research",
  "2": "crypto",
  "3": "chat",
  "4": "github",
  "5": "auto",
  research: "research",
  crypto: "crypto",
  chat: "chat",
  github: "github",
  auto: "auto",
};

const MODE_TYPES: Record<AgentModeType, string> = {
  research: "🔍 Research",
  crypto: "📈 Crypto",
  chat: "🤖 Chat",
  github: "🐙 GitHub",
  auto: "🛸 Auto",
};

// ── Main Loop ───────────────────────────────────────────────────────────────

async function main(): Promise<void> {
  if (opts.banner !== false) {
    printBanner();
  }

  let currentMode: AgentModeType = (MODE_MAP[opts.mode] as AgentModeType) || "auto";
  const agent = new UFOAgent(currentMode);

  printModeMenu();

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    terminal: true,
  });

  const prompt = (): Promise<string> => {
    return new Promise((resolve) => {
      const modeLabel = MODE_TYPES[currentMode] || "🛸 Auto";
      process.stdout.write(
        colors.secondary.bold(`\n  [${modeLabel}] `) + colors.white("› ")
      );
      rl.once("line", (line) => resolve(line.trim()));
    });
  };

  console.log(
    colors.muted("  Tip: Start typing, or pick a mode first (1-5)")
  );

  while (true) {
    let userInput: string;

    try {
      userInput = await prompt();
    } catch {
      break;
    }

    if (!userInput) continue;

    // ── Special Commands ───────────────────────────────────────────────────

    if (["exit", "quit", "bye", "q"].includes(userInput.toLowerCase())) {
      console.log();
      printSuccess("Goodbye! UFO Agent signing off. 🛸");
      console.log();
      rl.close();
      process.exit(0);
    }

    // Mode switching via number
    if (MODE_MAP[userInput]) {
      const newMode = MODE_MAP[userInput];
      currentMode = newMode;
      agent.setMode(newMode);
      printSuccess(`Switched to ${MODE_TYPES[newMode]} mode`);
      continue;
    }

    if (userInput === "/help" || userInput === "help") {
      printModeMenu();
      continue;
    }

    if (userInput === "/status") {
      agent.printStatus();
      continue;
    }

    if (userInput === "/memory") {
      const stats = agent.getMemoryStats();
      formatMemoryStats(stats);
      continue;
    }

    if (userInput === "/clear") {
      agent.clearHistory();
      printSuccess("Conversation history cleared.");
      continue;
    }

    if (userInput === "/forget") {
      agent.clearMemory();
      printSuccess("Agent memory cleared.");
      continue;
    }

    if (userInput === "/mode") {
      printModeMenu();
      continue;
    }

    // ── Mode shortcut prefix: @research, @crypto, @github ─────────────────

    let processedInput = userInput;

    if (userInput.startsWith("@research ")) {
      currentMode = "research";
      agent.setMode("research");
      processedInput = userInput.replace("@research ", "");
    } else if (userInput.startsWith("@crypto ")) {
      currentMode = "crypto";
      agent.setMode("crypto");
      processedInput = userInput.replace("@crypto ", "");
    } else if (userInput.startsWith("@github ")) {
      currentMode = "github";
      agent.setMode("github");
      processedInput = userInput.replace("@github ", "");
    } else if (userInput.startsWith("@chat ")) {
      currentMode = "chat";
      agent.setMode("chat");
      processedInput = userInput.replace("@chat ", "");
    }

    // ── Run Agent ──────────────────────────────────────────────────────────

    printUserMessage(processedInput);
    printDivider();

    printThinking();
    const spinner = setInterval(() => {
      process.stdout.write(".");
    }, 500);

    try {
      const response = await agent.run(processedInput);
      clearInterval(spinner);
      process.stdout.write("\n");
      printAssistantMessage(response);
    } catch (error: unknown) {
      clearInterval(spinner);
      process.stdout.write("\n");
      const msg = error instanceof Error ? error.message : String(error);
      printError(msg);

      if (msg.includes("authentication") || msg.includes("401")) {
        printInfo("Check your ANTHROPIC_API_KEY in .env file.");
      }
    }

    printDivider();
  }
}

main().catch((err) => {
  printError(err.message);
  process.exit(1);
});
