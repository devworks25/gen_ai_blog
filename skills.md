# Working in genai_blog_ui

Read this before you change the website, whether you are a developer or an AI assistant. The [README](README.md) has the setup, every page and every API address.

## What this project does

The blog's website, built with React, TypeScript and SCSS. It shows and sends data, and the backend decides what is allowed. It talks to two other projects:

- `genai_blog`, the API, for posts, comments and logins
- `genai_blog_mcp`, the AI agents, for the chat window (addresses under `/agents`)

There is no AI code here, only the chat window.

## Where things are

| Folder in `src/` | Holds |
|---|---|
| `pages/` | One folder per page |
| `components/` | Parts that several pages use |
| `services/` | All requests. `apiClient.ts` sends them and reads errors |
| `context/`, `hooks/` | Who is signed in, and loading the list of posts |
| `types/` | The shapes of the data, equal to the JSON of the backend |
| `utils/` | Date format and form checks |
| `styles/` | Colors, spacing and mixins |

`App.tsx` connects addresses with pages. `vite.config.ts` (development) and `nginx.conf` (Docker) both pass the logins and `/agents` on to the other projects.

## Run and test

With Docker, at http://localhost:5173:

```bash
docker compose up -d --build        # start, or apply any change to code or .env
docker compose down                 # stop
```

While you change code, use the development server, which shows changes at once. It needs Node.js 22.22 or newer:

```bash
docker compose down                 # frees the port
npm install                         # only the first time
npm run dev
```

**Never run both.** The browser may then show the development server while you expect the container. If the website looks old or says "not found", check this first:

```bash
lsof -nP -iTCP:5173 -sTCP:LISTEN
```

There are no automated tests. Before every commit, run these two and try the change in the browser:

```bash
npm run lint
npm run build
```

## Common tasks

### Add a page

1. Create `src/pages/<Name>Page/` with `<Name>Page.tsx` and `<Name>Page.module.scss`. Set the `<title>` as the other pages do.
2. Add a `<Route>` in `src/App.tsx`, and a link in `NavigationBar.tsx` if people should find it there.
3. Show loading, errors and empty lists with `StatusMessage`.
4. If it needs a login, read it with `useAuth()` and tell visitors to sign in.

### Call an endpoint

1. Describe the JSON in `src/types/`.
2. Add a function to the fitting file in `src/services/`, with `sendApiRequest`. Pass `accessToken` if a login is needed.
3. Call it from the page, and show a problem with `getErrorMessage(error)`.

Components never call `fetch` themselves.

### Support a new change in the chat

The agent needs it first, see `skills.md` in `genai_blog_mcp`. Then add the action to `src/types/chatAgent.types.ts`, and its question and button text to `PROPOSAL_TEXTS` in `ProposalCard.tsx`.

### Add a login address

Add it to the proxy in `vite.config.ts` and to `nginx.conf`. If one is missing, the login works only in development or only in Docker. A callback address also has to be in Okta.

### Add a setting

Add it to `.env`, and with a comment to `.env.example`. A setting for the browser starts with `VITE_` and also belongs in `src/vite-env.d.ts`, in `docker-compose.yml` under `args`, and in the `Dockerfile` as `ARG`.

## Settings

All are in `.env`, all are required, and [.env.example](.env.example) explains each one. Never commit `.env`.

| Subject | Names |
|---|---|
| Browser | `VITE_API_BASE_URL` |
| Development server and Docker | `WEBSITE_PORT` |
| Development server only | `AGENTS_URL` |
| Docker only | `APP_NAME`, `DOCKER_API_URL`, `DOCKER_AGENTS_URL`, `PUBLISH_HOST` |

Everything that starts with `VITE_` is visible to every visitor, so it must never hold a secret.

## Rules

- **No hardcoded settings.** Addresses and ports come from `.env`. The one exception is the address of Okta's sign-up form in `oktaFormService.ts`, because its version and its security hash belong together.
- **Asking is free, changing needs a login.** The chat answers everyone. Writing, editing, commenting and deleting show a login first.
- **Only your own.** Show edit and delete only for the person's own posts and comments, and for post moderators where they may. The backend checks it again.
- **Ask before a change that can't be undone.** Deleting needs a second click. In the chat, every change needs one.
- **Internal details stay internal.** Show no file names of the policies, IDs or technical errors.
- **Text from people is never HTML.** Use `react-markdown` for posts and `SafeMarkdown` in the chat, which also blocks pictures.
- **Names:** components and types in PascalCase, functions and variables in camelCase, never starting with an underscore. No `any`.
- **Styles:** SCSS modules with the values from `src/styles`, loaded with `@use '../../styles' as *;`.
- **Simple code.** Small components, clear names, few files, and a short comment only for the reason behind something.
- **No secrets** in code, documents or commits. This repository is public.
