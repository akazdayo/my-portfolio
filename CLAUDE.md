# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Personal portfolio site built with Astro, React, and Tailwind CSS v4. Deployed to Cloudflare Pages using Wrangler. Dynamically fetches and displays GitHub repositories at build time.

## Commands

**Development:**

```bash
pnpm dev                    # Start dev server at localhost:4321
pnpm build                  # Build for production (auto-runs fetch-repos.mjs prebuild)
pnpm preview                # Preview production build with Wrangler
pnpm knip                   # Check for unused dependencies and exports
```

**Deploy:**

- Build artifacts go to `./dist/`
- Deploy via Wrangler (configured in `wrangler.jsonc`)

## Architecture

**Framework:** Astro 5 with React integration and Cloudflare adapter

**Styling:** Tailwind CSS v4 (via Vite plugin), custom color scheme (`#f7f3ee` background, `#2f3137` text)

**Build-time Data Fetching:**

- `scripts/fetch-repos.mjs` runs before build (prebuild hook)
- Fetches repos from GitHub API for user specified in `PUBLIC_GITHUB_USERNAME` env var
- Also fetches extra repos specified in `GITHUB_EXTRA_REPOS` (comma-separated `owner/repo` format)
- Outputs merged/deduplicated results to `public/repos.json`
- React component (`RepoSection.tsx`) reads this static JSON at runtime

**Page Structure (src/pages/index.astro):**

1. Header
2. Hero
3. TimelineSection
4. AboutSection
5. RepoSection (React, hydrated with `client:idle`)
6. ContactSection
7. PageFooter

**Environment Variables:**

- `PUBLIC_GITHUB_USERNAME` - GitHub username for repo fetching (required)
- `GITHUB_REPOS_PER_PAGE` - API pagination (default: 100)
- `GITHUB_REPOS_OUTPUT` - Output filename (default: repos.json)
- `GITHUB_EXTRA_REPOS` - Comma-separated list of additional repos to include (e.g., `user1/repo1,user2/repo2`)

**Key Files:**

- `scripts/fetch-repos.mjs` - Repository data fetching logic
- `src/components/portfolio/RepoSection.tsx` - Repository display with search/filter/sort
- `astro.config.mjs` - Astro configuration (React, Tailwind, Cloudflare adapter)
- `wrangler.jsonc` - Cloudflare deployment config
