---
name: following-website-rules
description: Gives the coding rules, folder structure and settings of genai_blog_ui, the blog's React website. Use before writing, changing or reviewing TypeScript, React or SCSS code there, when asked where something belongs or how to name it, and when adding a setting, port or address to the website's .env.
---

# Website rules

## Rules

- **No hardcoded settings.** Addresses and ports come from `.env`. The one exception is the address of Okta's sign-up form in `oktaFormService.ts`, because its version and its security hash belong together.
- **Asking is free, changing needs a login.** The chat answers everyone. Writing, editing, commenting and deleting ask for a login first.
- **Only your own.** Show edit and delete only for the person's own posts and comments, and for post moderators where they may. The backend checks it again.
- **Ask before a change that can't be undone.** Deleting needs a second click. In the chat, every change needs one.
- **Internal details stay internal.** Show no file names of the policies, IDs or technical errors.
- **Text from people is never HTML.** Use `react-markdown` for posts and `SafeMarkdown` in the chat, which also blocks pictures.
- **Names:** components and types in PascalCase, functions and variables in camelCase, never starting with an underscore. No `any`.
- **Styles:** SCSS modules with the values from `src/styles`, loaded with `@use '../../styles' as *;`.
- **Simple code.** Small components, clear names, few files. A comment explains a reason, not what a line does. No new file in the project's main folder unless a tool needs it there.
- **No AI code here**, only the chat window. The agents are in `genai_blog_mcp`.
- **No secrets** in code, documents or commits. This repository is public, and everything that starts with `VITE_` is visible to every visitor.

## Structure

| Folder in `src/` | Holds |
|---|---|
| `pages/` | One folder per page |
| `components/` | Parts that several pages use |
| `services/` | All requests. `apiClient.ts` sends them and reads errors |
| `context/`, `hooks/` | Who is signed in, and loading the list of posts |
| `types/` | The shapes of the data, equal to the JSON of the backend |
| `utils/` | Date format and form checks |
| `styles/` | Colors, spacing and mixins |

The [README](../../../README.md) lists every page and every API address.

## Add a setting

Add it to `.env`, and with a comment to `.env.example`. Never commit `.env`. A setting for the browser starts with `VITE_` and also belongs in `src/vite-env.d.ts`, in `docker-compose.yml` under `args`, and in the `Dockerfile` as `ARG`.
