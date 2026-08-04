const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const REVALIDATE_SECONDS = 3600;

type RawRepo = {
  full_name?: string;
  name?: string;
  description?: string | null;
  homepage?: string | null;
  language?: string | null;
  stargazers_count?: number;
  forks_count?: number;
  topics?: string[];
  pushed_at?: string;
  updated_at?: string;
};

export type EnrichedProject = {
  stars?: number;
  forks?: number;
  language?: string;
  description?: string | null;
  pushedAt?: string;
  topics: string[];
  previewImage?: string;
};

export function parseGithubRepo(codeUrl?: string): {
  owner: string;
  repo: string;
} | null {
  if (!codeUrl) return null;
  const match = codeUrl.match(
    /github\.com\/([^/]+)\/([^/]+?)(?:\.git)?\/?$/,
  );
  if (!match) return null;
  return { owner: match[1], repo: match[2] };
}

async function fetchRepo(
  owner: string,
  repo: string,
): Promise<EnrichedProject> {
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
  };
  if (GITHUB_TOKEN) {
    headers.Authorization = `Bearer ${GITHUB_TOKEN}`;
  }

  const res = await fetch(
    `https://api.github.com/repos/${owner}/${repo}`,
    { headers, next: { revalidate: REVALIDATE_SECONDS } },
  );

  if (!res.ok) {
    throw new Error(`GitHub API ${res.status} for ${owner}/${repo}`);
  }

  const data = (await res.json()) as RawRepo;
  return {
    stars: data.stargazers_count,
    forks: data.forks_count,
    language: data.language ?? undefined,
    description: data.description ?? undefined,
    pushedAt: data.pushed_at ?? data.updated_at ?? undefined,
    topics: data.topics ?? [],
  };
}

export async function enrichProjects<T extends { code?: string }>(
  projects: T[],
): Promise<(T & { github?: EnrichedProject })[]> {
  const results = await Promise.allSettled(
    projects.map(async (project) => {
      const parsed = parseGithubRepo(project.code);
      if (!parsed) return { project, github: undefined };
      const github = await fetchRepo(parsed.owner, parsed.repo);
      return { project, github };
    }),
  );

  return results.map((result) =>
    result.status === "fulfilled"
      ? { ...result.value.project, github: result.value.github ?? undefined }
      : { ...(result as unknown as { project: T }).project },
  );
}