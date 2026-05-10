// ====================================
// 🛸 Terminal of UFO — Web Research Tool
// ====================================

import axios from "axios";
import * as cheerio from "cheerio";
import { ToolResult, WebSearchResult, ResearchReport } from "../types";

const SERPER_API = "https://google.serper.dev/search";
const USER_AGENT =
  "Mozilla/5.0 (compatible; TerminalOfUFO/1.0; +https://github.com/talons-protocol/terminal-of-ufo)";

export async function webSearch(
  query: string,
  numResults: number = 5
): Promise<ToolResult> {
  try {
    const serperKey = process.env.SERPER_API_KEY;

    if (serperKey) {
      // Use Serper API for Google Search results
      const response = await axios.post(
        SERPER_API,
        { q: query, num: numResults },
        {
          headers: {
            "X-API-KEY": serperKey,
            "Content-Type": "application/json",
          },
          timeout: 10000,
        }
      );

      const results: WebSearchResult[] = (response.data.organic || [])
        .slice(0, numResults)
        .map((r: { title: string; link: string; snippet: string }) => ({
          title: r.title,
          url: r.link,
          snippet: r.snippet,
          source: new URL(r.link).hostname,
        }));

      return { success: true, data: results };
    } else {
      // Fallback: DuckDuckGo HTML scraping
      const ddgUrl = `https://html.duckduckgo.com/html/?q=${encodeURIComponent(query)}`;
      const response = await axios.get(ddgUrl, {
        headers: { "User-Agent": USER_AGENT },
        timeout: 10000,
      });

      const $ = cheerio.load(response.data);
      const results: WebSearchResult[] = [];

      $(".result").each((i, el) => {
        if (i >= numResults) return false;
        const title = $(el).find(".result__title").text().trim();
        const url = $(el).find(".result__url").text().trim();
        const snippet = $(el).find(".result__snippet").text().trim();
        if (title && url) {
          results.push({
            title,
            url: url.startsWith("http") ? url : `https://${url}`,
            snippet,
            source: url.split("/")[0],
          });
        }
      });

      return { success: true, data: results };
    }
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return { success: false, error: `Web search failed: ${msg}` };
  }
}

export async function fetchPageContent(url: string): Promise<ToolResult> {
  try {
    const response = await axios.get(url, {
      headers: { "User-Agent": USER_AGENT },
      timeout: 15000,
      maxRedirects: 5,
    });

    const $ = cheerio.load(response.data);

    // Remove script, style, nav, footer, ads
    $(
      "script, style, nav, footer, header, aside, .ad, .advertisement, #cookie-banner"
    ).remove();

    // Extract meaningful content
    const title = $("title").text().trim() || $("h1").first().text().trim();
    const metaDesc =
      $('meta[name="description"]').attr("content") ||
      $('meta[property="og:description"]').attr("content") ||
      "";

    // Get main content
    let content = "";
    const mainSelectors = [
      "main",
      "article",
      '[role="main"]',
      ".content",
      "#content",
      ".post-content",
      ".article-body",
    ];

    for (const selector of mainSelectors) {
      const el = $(selector);
      if (el.length > 0) {
        content = el.text().replace(/\s+/g, " ").trim();
        break;
      }
    }

    if (!content) {
      content = $("body").text().replace(/\s+/g, " ").trim();
    }

    // Limit content length
    const truncated = content.length > 5000 ? content.slice(0, 5000) + "..." : content;

    return {
      success: true,
      data: {
        url,
        title,
        description: metaDesc,
        content: truncated,
        wordCount: content.split(" ").length,
      },
    };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return { success: false, error: `Failed to fetch page: ${msg}` };
  }
}

export async function searchNews(
  topic: string,
  daysBack: number = 7
): Promise<ToolResult> {
  try {
    const newsApiKey = process.env.NEWS_API_KEY;

    if (newsApiKey) {
      const fromDate = new Date();
      fromDate.setDate(fromDate.getDate() - daysBack);
      const from = fromDate.toISOString().split("T")[0];

      const response = await axios.get("https://newsapi.org/v2/everything", {
        params: {
          q: topic,
          from,
          sortBy: "relevancy",
          pageSize: 10,
          language: "en",
          apiKey: newsApiKey,
        },
        timeout: 10000,
      });

      const articles = response.data.articles.map(
        (a: {
          title: string;
          url: string;
          description: string;
          source: { name: string };
          publishedAt: string;
        }) => ({
          title: a.title,
          url: a.url,
          snippet: a.description,
          source: a.source.name,
          publishedAt: a.publishedAt,
        })
      );

      return { success: true, data: articles };
    } else {
      // Fallback to web search with news context
      return webSearch(`${topic} news latest`, 8);
    }
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return { success: false, error: `News search failed: ${msg}` };
  }
}

export function buildResearchReport(
  query: string,
  results: WebSearchResult[],
  summary: string
): ResearchReport {
  return {
    query,
    timestamp: new Date().toISOString(),
    results,
    summary,
    keyFindings: summary
      .split(".")
      .filter((s) => s.trim().length > 20)
      .slice(0, 5)
      .map((s) => s.trim()),
  };
}
