# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Personal portfolio site built with Astro, React, and Tailwind CSS v4. Deployed to Cloudflare Pages using Wrangler. GitHub repositories are fetched client-side from the GitHub REST API.

## Commands

**Development:**

```bash
pnpm dev                    # Start dev server at localhost:4321
pnpm build                  # Build for production
pnpm preview                # Preview production build with Wrangler
pnpm knip                   # Check for unused dependencies and exports
```

**Deploy:**

- Build artifacts go to `./dist/`
- Deploy via Wrangler (configured in `wrangler.jsonc`)

## Architecture

**Framework:** Astro 5 with React integration and Cloudflare adapter

**Styling:** Tailwind CSS v4 (via Vite plugin), custom color scheme (`#f7f3ee` background, `#2f3137` text)

**Client-side Data Fetching:**

- `RepoSection.tsx` fetches repositories directly from the GitHub REST API at runtime (hydrated with `client:idle`)
- Fetches user repos via `api.github.com/users/{username}/repos` with pagination
- Extra repos fetched individually via `api.github.com/repos/{owner}/{repo}`
- Results are merged, deduplicated, and rendered with skeleton loading states
- Unauthenticated API: 60 requests/hour per IP

**Page Structure (src/pages/index.astro):**

1. Header
2. Hero
3. TimelineSection
4. AboutSection
5. RepoSection (React, hydrated with `client:idle`, fetches from GitHub API)
6. ContactSection
7. PageFooter

**Environment Variables:**

- `PUBLIC_GITHUB_USERNAME` - GitHub username for repo fetching (required)
- `PUBLIC_GITHUB_EXTRA_REPOS` - Comma-separated list of additional repos to include (e.g., `user1/repo1,user2/repo2`)

**Key Files:**

- `src/components/portfolio/RepoSection.tsx` - Repository fetching, display with search/filter/sort
- `astro.config.mjs` - Astro configuration (React, Tailwind, Cloudflare adapter)
- `wrangler.jsonc` - Cloudflare deployment config
