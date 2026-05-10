// ====================================
// 🛸 Terminal of UFO — Memory System
// ====================================

import * as fs from "fs";
import * as path from "path";
import * as crypto from "crypto";
import { AgentMemory, MemoryItem } from "../types";

const MEMORY_FILE = process.env.MEMORY_FILE || ".ufo_memory.json";
const MAX_ITEMS = parseInt(process.env.MAX_MEMORY_ITEMS || "50");

export class MemoryManager {
  private filePath: string;
  private memory: AgentMemory;

  constructor() {
    this.filePath = path.resolve(process.cwd(), MEMORY_FILE);
    this.memory = this.load();
  }

  private load(): AgentMemory {
    try {
      if (fs.existsSync(this.filePath)) {
        const raw = fs.readFileSync(this.filePath, "utf-8");
        return JSON.parse(raw);
      }
    } catch {
      // Corrupt file, start fresh
    }
    return { items: [], lastUpdated: new Date().toISOString() };
  }

  private save(): void {
    try {
      this.memory.lastUpdated = new Date().toISOString();
      fs.writeFileSync(this.filePath, JSON.stringify(this.memory, null, 2));
    } catch {
      // Silent fail — memory is non-critical
    }
  }

  add(
    type: MemoryItem["type"],
    query: string,
    summary: string,
    tags: string[] = []
  ): void {
    if (!process.env.ENABLE_MEMORY || process.env.ENABLE_MEMORY === "false")
      return;

    const item: MemoryItem = {
      id: crypto.randomBytes(8).toString("hex"),
      timestamp: new Date().toISOString(),
      type,
      query,
      summary: summary.slice(0, 500),
      tags,
    };

    this.memory.items.unshift(item);

    // Trim to max
    if (this.memory.items.length > MAX_ITEMS) {
      this.memory.items = this.memory.items.slice(0, MAX_ITEMS);
    }

    this.save();
  }

  search(query: string, limit: number = 5): MemoryItem[] {
    const q = query.toLowerCase();
    return this.memory.items
      .filter(
        (item) =>
          item.query.toLowerCase().includes(q) ||
          item.summary.toLowerCase().includes(q) ||
          item.tags.some((t) => t.toLowerCase().includes(q))
      )
      .slice(0, limit);
  }

  getRecent(type?: MemoryItem["type"], limit: number = 5): MemoryItem[] {
    const items = type
      ? this.memory.items.filter((i) => i.type === type)
      : this.memory.items;
    return items.slice(0, limit);
  }

  clear(): void {
    this.memory = { items: [], lastUpdated: new Date().toISOString() };
    this.save();
  }

  getStats(): {
    total: number;
    byType: Record<string, number>;
    lastUpdated: string;
  } {
    const byType: Record<string, number> = {};
    this.memory.items.forEach((i) => {
      byType[i.type] = (byType[i.type] || 0) + 1;
    });
    return {
      total: this.memory.items.length,
      byType,
      lastUpdated: this.memory.lastUpdated,
    };
  }

  buildContextString(query: string): string {
    const relevant = this.search(query, 3);
    const recent = this.getRecent(undefined, 3);

    const all = [...relevant, ...recent].filter(
      (v, i, arr) => arr.findIndex((t) => t.id === v.id) === i
    );

    if (all.length === 0) return "";

    return (
      "\n\n[MEMORY CONTEXT]\n" +
      all
        .map(
          (m) =>
            `- [${m.type.toUpperCase()} | ${new Date(m.timestamp).toLocaleDateString()}] Q: "${m.query}" → ${m.summary}`
        )
        .join("\n")
    );
  }
}
