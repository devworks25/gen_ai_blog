---
name: adding-website-pages
description: Adds or changes a page, component, form or menu link of the blog's React website in genai_blog_ui, and loads its data from the blog API. Use when the user asks for a new page or button, wants the website to show or send something new, or needs a new login address passed on.
---

# Add a page

Follow the rules in the `following-website-rules` skill.

## The page

1. Create `src/pages/<Name>Page/` with `<Name>Page.tsx` and `<Name>Page.module.scss`. Set the `<title>` as the other pages do.
2. Add a `<Route>` in `src/App.tsx`, and a link in `NavigationBar.tsx` if people should find it there.
3. Show loading, errors, success and empty lists with `StatusMessage`.
4. If it needs a login, read it with `useAuth()` and tell visitors to sign in. `userSession` is a user or agent, `adminSession` a post moderator, and `session` any of them.
5. Add the page to the README's table.

`src/pages/CommentReviewPage` is a good example with a login, a list and buttons.

## The data

1. Describe the JSON in `src/types/`.
2. Add a function to the fitting file in `src/services/`, with `sendApiRequest`. Pass `accessToken` if a login is needed.
3. Call it from the page, and show a problem with `getErrorMessage(error)`.

Pages and components never call `fetch` themselves.

## Addresses that the web server passes on

Logins and the chat go through the website's own server. A new one belongs in both `vite.config.ts` (development) and `nginx.conf` (Docker). If one is missing, it works in only one of them. A login's callback address also needs a `<Route>` and an entry in Okta.

Then check the result, see the `running-and-testing-website` skill.
