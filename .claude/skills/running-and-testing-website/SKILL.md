---
name: running-and-testing-website
description: Starts, builds and checks genai_blog_ui, the blog's React website, with Docker or npm run dev. Use when the user asks to run or restart the website or UI, before committing a website change, or when localhost:5173 shows an old version, "not found" or an error.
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

If one reports a problem, fix it and run both again until they pass.

## Problems

| Problem | Solution |
|---|---|
| The website looks old or says "not found" | See what uses the port: `lsof -nP -iTCP:5173 -sTCP:LISTEN`. If it lists `node` and Docker, stop one of them |
| "Can't reach the blog server" | Start `genai_blog`, and check `ALLOWED_ORIGINS` in its `.env` |
| The chat doesn't answer | Start `genai_blog_mcp` |

More are in the [README](../../../README.md#if-something-doesnt-work).
