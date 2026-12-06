import type { DownloadsResponse, NewsArticle, Project } from "./types";

const DOWNLOADS_URL = "/downloads.json";
const NEWS_URL = "/news.json";
const PROJECTS_URL = "/projects.json";

export async function fetchDownloads(): Promise<DownloadsResponse> {
	const res = await fetch(DOWNLOADS_URL);
	if (!res.ok) throw new Error(`Failed to load downloads (${res.status})`);
	return res.json();
}

export async function fetchNews(): Promise<NewsArticle[]> {
	const res = await fetch(NEWS_URL);
	if (!res.ok) throw new Error(`Failed to load news (${res.status})`);
	const articles: NewsArticle[] = await res.json();
	// Newest first. Articles sharing a date are ordered by position in
	// news.json, later entries being newer (they're appended as they're written).
	return articles
		.map((article, index) => ({ article, index }))
		.sort((a, b) => new Date(b.article.date).getTime() - new Date(a.article.date).getTime() || b.index - a.index)
		.map(({ article }) => article);
}

export async function fetchProjects(): Promise<Project[]> {
	const res = await fetch(PROJECTS_URL);
	if (!res.ok) throw new Error(`Failed to load projects (${res.status})`);
	return res.json();
}
