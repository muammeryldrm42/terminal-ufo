// ====================================
// 🛸 Terminal of UFO — GitHub Automation Tool
// ====================================

import axios from "axios";
import { ToolResult, GitHubRepo, GitHubIssue } from "../types";

const GH_BASE = "https://api.github.com";

function ghHeaders(): Record<string, string> {
  const token = process.env.GITHUB_TOKEN;
  return {
    Accept: "application/vnd.github.v3+json",
    "User-Agent": "TerminalOfUFO/1.0",
    ...(token ? { Authorization: `token ${token}` } : {}),
  };
}

export async function getUserRepos(
  username: string,
  sort: "updated" | "stars" | "created" = "updated",
  limit: number = 10
): Promise<ToolResult> {
  try {
    const response = await axios.get(`${GH_BASE}/users/${username}/repos`, {
      headers: ghHeaders(),
      params: {
        sort,
        direction: "desc",
        per_page: limit,
        type: "public",
      },
      timeout: 10000,
    });

    const repos: GitHubRepo[] = response.data.map((r: GitHubRepo) => ({
      name: r.name,
      full_name: r.full_name,
      description: r.description,
      html_url: r.html_url,
      stargazers_count: r.stargazers_count,
      forks_count: r.forks_count,
      language: r.language,
      updated_at: r.updated_at,
      open_issues_count: r.open_issues_count,
      topics: r.topics || [],
    }));

    return { success: true, data: repos };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return { success: false, error: `GitHub repos fetch failed: ${msg}` };
  }
}

export async function getRepoDetails(
  owner: string,
  repo: string
): Promise<ToolResult> {
  try {
    const [repoRes, contributorsRes, languagesRes, releasesRes] =
      await Promise.allSettled([
        axios.get(`${GH_BASE}/repos/${owner}/${repo}`, {
          headers: ghHeaders(),
          timeout: 10000,
        }),
        axios.get(`${GH_BASE}/repos/${owner}/${repo}/contributors`, {
          headers: ghHeaders(),
          params: { per_page: 5 },
          timeout: 10000,
        }),
        axios.get(`${GH_BASE}/repos/${owner}/${repo}/languages`, {
          headers: ghHeaders(),
          timeout: 10000,
        }),
        axios.get(`${GH_BASE}/repos/${owner}/${repo}/releases`, {
          headers: ghHeaders(),
          params: { per_page: 3 },
          timeout: 10000,
        }),
      ]);

    const repoData =
      repoRes.status === "fulfilled" ? repoRes.value.data : null;
    if (!repoData) throw new Error("Repository not found");

    const contributors =
      contributorsRes.status === "fulfilled"
        ? contributorsRes.value.data.map(
            (c: { login: string; contributions: number; avatar_url: string }) => ({
              login: c.login,
              contributions: c.contributions,
              avatar: c.avatar_url,
            })
          )
        : [];

    const languages =
      languagesRes.status === "fulfilled" ? languagesRes.value.data : {};

    const releases =
      releasesRes.status === "fulfilled"
        ? releasesRes.value.data.map(
            (r: { tag_name: string; name: string; published_at: string; html_url: string }) => ({
              tag: r.tag_name,
              name: r.name,
              publishedAt: r.published_at,
              url: r.html_url,
            })
          )
        : [];

    return {
      success: true,
      data: {
        name: repoData.name,
        fullName: repoData.full_name,
        description: repoData.description,
        url: repoData.html_url,
        stars: repoData.stargazers_count,
        forks: repoData.forks_count,
        watchers: repoData.watchers_count,
        openIssues: repoData.open_issues_count,
        language: repoData.language,
        license: repoData.license?.name || "None",
        createdAt: repoData.created_at,
        updatedAt: repoData.updated_at,
        size: repoData.size,
        defaultBranch: repoData.default_branch,
        topics: repoData.topics,
        contributors,
        languages,
        releases,
      },
    };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return { success: false, error: `GitHub repo details failed: ${msg}` };
  }
}

export async function getRepoIssues(
  owner: string,
  repo: string,
  state: "open" | "closed" | "all" = "open",
  limit: number = 10
): Promise<ToolResult> {
  try {
    const response = await axios.get(
      `${GH_BASE}/repos/${owner}/${repo}/issues`,
      {
        headers: ghHeaders(),
        params: { state, per_page: limit, direction: "desc" },
        timeout: 10000,
      }
    );

    const issues: GitHubIssue[] = response.data
      .filter((i: { pull_request?: unknown }) => !i.pull_request)
      .map((i: GitHubIssue) => ({
        number: i.number,
        title: i.title,
        state: i.state,
        html_url: i.html_url,
        created_at: i.created_at,
        user: { login: i.user.login },
        labels: i.labels.map((l) => ({ name: l.name, color: l.color })),
        body: i.body ? i.body.slice(0, 300) : null,
      }));

    return { success: true, data: issues };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return { success: false, error: `GitHub issues fetch failed: ${msg}` };
  }
}

export async function createIssue(
  owner: string,
  repo: string,
  title: string,
  body: string,
  labels: string[] = []
): Promise<ToolResult> {
  try {
    if (!process.env.GITHUB_TOKEN) {
      return {
        success: false,
        error: "GITHUB_TOKEN required to create issues",
      };
    }

    const response = await axios.post(
      `${GH_BASE}/repos/${owner}/${repo}/issues`,
      { title, body, labels },
      { headers: ghHeaders(), timeout: 10000 }
    );

    return {
      success: true,
      data: {
        number: response.data.number,
        title: response.data.title,
        url: response.data.html_url,
        state: response.data.state,
      },
    };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return { success: false, error: `Create issue failed: ${msg}` };
  }
}

export async function searchGitHubRepos(
  query: string,
  language?: string,
  sortBy: "stars" | "updated" | "forks" = "stars",
  limit: number = 10
): Promise<ToolResult> {
  try {
    const q = language ? `${query} language:${language}` : query;

    const response = await axios.get(`${GH_BASE}/search/repositories`, {
      headers: ghHeaders(),
      params: { q, sort: sortBy, order: "desc", per_page: limit },
      timeout: 10000,
    });

    const repos = response.data.items.map(
      (r: GitHubRepo & { stargazers_count: number; forks_count: number }) => ({
        name: r.name,
        fullName: r.full_name,
        description: r.description,
        url: r.html_url,
        stars: r.stargazers_count,
        forks: r.forks_count,
        language: r.language,
        updatedAt: r.updated_at,
        topics: r.topics || [],
      })
    );

    return {
      success: true,
      data: { totalCount: response.data.total_count, repos },
    };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return { success: false, error: `GitHub search failed: ${msg}` };
  }
}

export async function getUserProfile(username: string): Promise<ToolResult> {
  try {
    const [userRes, eventsRes] = await Promise.allSettled([
      axios.get(`${GH_BASE}/users/${username}`, {
        headers: ghHeaders(),
        timeout: 10000,
      }),
      axios.get(`${GH_BASE}/users/${username}/events/public`, {
        headers: ghHeaders(),
        params: { per_page: 10 },
        timeout: 10000,
      }),
    ]);

    if (userRes.status === "rejected") throw new Error("User not found");

    const u = userRes.value.data;
    const events =
      eventsRes.status === "fulfilled"
        ? eventsRes.value.data
            .slice(0, 5)
            .map((e: { type: string; repo: { name: string }; created_at: string }) => ({
              type: e.type,
              repo: e.repo.name,
              createdAt: e.created_at,
            }))
        : [];

    return {
      success: true,
      data: {
        login: u.login,
        name: u.name,
        bio: u.bio,
        company: u.company,
        location: u.location,
        blog: u.blog,
        publicRepos: u.public_repos,
        followers: u.followers,
        following: u.following,
        createdAt: u.created_at,
        avatarUrl: u.avatar_url,
        profileUrl: u.html_url,
        recentActivity: events,
      },
    };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return { success: false, error: `GitHub profile failed: ${msg}` };
  }
}

export async function getRepoPullRequests(
  owner: string,
  repo: string,
  state: "open" | "closed" | "all" = "open",
  limit: number = 10
): Promise<ToolResult> {
  try {
    const response = await axios.get(
      `${GH_BASE}/repos/${owner}/${repo}/pulls`,
      {
        headers: ghHeaders(),
        params: { state, per_page: limit, direction: "desc" },
        timeout: 10000,
      }
    );

    const prs = response.data.map((p: {
      number: number;
      title: string;
      state: string;
      html_url: string;
      user: { login: string };
      created_at: string;
      merged_at: string | null;
    }) => ({
      number: p.number,
      title: p.title,
      state: p.state,
      url: p.html_url,
      author: p.user.login,
      createdAt: p.created_at,
      mergedAt: p.merged_at,
    }));

    return { success: true, data: prs };
  } catch (error: unknown) {
    const msg = error instanceof Error ? error.message : String(error);
    return { success: false, error: `GitHub PRs fetch failed: ${msg}` };
  }
}
