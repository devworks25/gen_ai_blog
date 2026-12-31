---
name: running-and-testing-website
description: Gives the commands to start, build and check genai_blog_ui, the blog's React website, with Docker or the development server, and fixes for common problems. Use when starting the website, before committing a change, or when it shows an old version or an error.
---

# Run and test the website

Run these in the `genai_blog_ui` folder. The website is at http://localhost:5173.

With Docker:

```bash
docker compose up -d --build        # start, or apply any change to code or .env
docker compose down                 # stop
```

While you change code, the development server shows changes at once. It needs Node.js 22.22 or newer:

```bash
docker compose down                 # frees the port
npm install                         # only the first time
npm run dev
```

**Never run both.** The browser may then show the development server while you expect the container.

## Before every commit

There are no automated tests. Run these two, then try the change in the browser, signed out and with each login that it affects:

```bash
npm run lint
npm run build
```

## Problems

| Problem | Solution |
|---|---|
| The website looks old or says "not found" | See what uses the port: `lsof -nP -iTCP:5173 -sTCP:LISTEN`. If it lists `node` and Docker, stop one of them |
| "Can't reach the blog server" | Start `genai_blog`, and check `ALLOWED_ORIGINS` in its `.env` |
| The chat doesn't answer | Start `genai_blog_mcp` |

More are in the [README](../../../README.md#if-something-doesnt-work).
