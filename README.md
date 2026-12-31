# FastAPI Blog UI

A blog website built with React, TypeScript and SCSS. It uses the API of the `genai_blog` project. Everyone can read and search posts. Users can also write posts and comments. Both wait until a post moderator approves them. Post moderators approve or delete posts and comments, and answer readers.

Before you change the code, read [Working in this project](skills.md), the short guide for developers and AI assistants.

## Run it on your computer

You need Docker and the `genai_blog` backend.

### 1. Allow the website in the backend

In the `.env` file of `genai_blog`, set these two values. Keep the rest as it is.

```bash
# Lets the browser load posts from the React app (CORS)
ALLOWED_ORIGINS=["http://localhost:5173"]
# Okta sends people back to this address after signing in
BASE_URL=http://localhost:5173
```

Reading posts needs only `ALLOWED_ORIGINS`. Signing in also needs `BASE_URL` and step 2.

### 2. Allow the website in Okta

In the Okta admin console, open your blog's application and add these to **Sign-in redirect URIs**:

```text
http://localhost:5173/auth/user/callback
http://localhost:5173/auth/agent/callback
http://localhost:5173/auth/admin/callback
```

### 3. Start the backend

```bash
cd genai_blog
docker compose up -d --build
```

For a new database, also create the tables: `docker compose exec fastapi alembic upgrade head`. If you already have posts, read the backend's setup guide about backups first.

### 4. Start the website

```bash
cd genai_blog_ui
cp .env.example .env   # only the first time
docker compose up -d --build
```

Then open http://localhost:5173. Run the same command again after changing the code or `.env`. `docker compose down` stops the website.

### While you change the code

The development server shows every change at once. It needs Node.js 22.22 or newer (check with `node -v`) and uses the same port, so stop the container first.

```bash
docker compose down
npm install
npm run dev
```

`npm install` is only needed once.

### Other commands

| Command | What it does |
|---|---|
| `npm run build` | Checks the types and creates the finished website in `dist` |
| `npm run lint` | Looks for common mistakes |

## Settings

| Variable in `.env` | Meaning |
|---|---|
| `APP_NAME` | Name of the project and its container in Docker |
| `VITE_API_BASE_URL` | Address of the FastAPI backend, as the browser sees it |
| `WEBSITE_PORT` | Port of the website. Okta and the backend's `.env` know it, too. |
| `AGENTS_URL` | Address of the chat's AI agents, for `npm run dev` |
| `DOCKER_API_URL`, `DOCKER_AGENTS_URL` | The backend and the agents, as seen from inside the container |
| `PUBLISH_HOST` | Who can open the container's website. `127.0.0.1` means only this computer. |

All are required, and addresses have no slash at the end. If one is missing, the start stops with a message that names it.

Everything that starts with `VITE_` is visible in the browser, so never put a secret here.

## Packages

`npm install` installs all of these.

| Package | Purpose |
|---|---|
| `react`, `react-dom` | The user interface |
| `react-router` | Pages and navigation |
| `react-markdown` | Shows the Markdown text of a post safely |
| `@fontsource-variable/literata`, `@fontsource-variable/instrument-sans` | The two fonts |
| `sass` | Turns SCSS into CSS |
| `vite`, `typescript`, `oxlint` | Development server, type checks and code checks |

To set up the same packages in an empty project:

```bash
npm create vite@latest my-blog -- --template react-ts
cd my-blog
npm install react-router react-markdown @fontsource-variable/literata @fontsource-variable/instrument-sans
npm install -D sass
```

## Folder structure

The layout follows the article "Recommended Industry-Standard React.js Folder Structure". Folders that this app doesn't need, such as `features`, `store` and `assets`, are left out.

```text
genai_blog_ui/
├── index.html               The page that React fills
├── vite.config.ts           Development server, including the sign-in proxy
├── Dockerfile               Builds the website and puts it in a small web server
├── docker-compose.yml       Starts the container with the settings from .env
├── nginx.conf               The container's web server, with the same sign-in proxy
├── .env / .env.example      Address of the backend
├── public/favicon.svg       Icon in the browser tab and top menu
└── src/
    ├── main.tsx             Starts the app
    ├── App.tsx              Connects addresses with pages
    ├── components/          Parts that several pages use
    │   ├── NavigationBar/   Links, sign in and sign out
    │   ├── BlogPostCard/    One post in the list
    │   ├── CommentCard/     One comment
    │   ├── CommentSection/  The comments below a post
    │   ├── ChatWindow/      The chat with the AI agents, and the changes to approve
    │   └── StatusMessage/   Loading, error, success and empty states
    ├── pages/               One folder for each page
    │   ├── HomePage/            List, search and page numbers
    │   ├── BlogPostDetailPage/  One post and its preview, with approve and delete
    │   ├── BlogPostFormPage/    Creates and edits posts
    │   ├── CommentReviewPage/   Comments that wait for approval
    │   ├── ManagePostsPage/     Your own posts, or posts that wait for approval
    │   ├── SignUpPage/          Shows Okta's sign-up form
    │   ├── SignInCallbackPage/  Finishes the Okta sign-in
    │   └── NotFoundPage/        Unknown addresses
    ├── services/            All communication with the backend
    │   ├── apiClient.ts         Sends requests and reads errors
    │   ├── blogPostService.ts   Read, write, approve and delete posts
    │   ├── commentService.ts    Read, write, approve and delete comments
    │   ├── chatAgentService.ts  Messages to the AI agents, and decisions
    │   ├── authService.ts       All logins and the saved session
    │   └── oktaFormService.ts   Shows Okta's sign-up form
    ├── hooks/
    │   ├── useBlogPosts.ts      Loads the list of posts
    │   └── useAuth.ts           Tells who is signed in
    ├── context/AuthContext.tsx  Shares the session with all components
    ├── types/               Shapes of the data
    ├── utils/               Date format and form checks
    └── styles/              Colors, spacing, breakpoint, mixins, global styles
```

The backend stays in its own project:

```text
genai_blog/app/
├── main.py            Creates the FastAPI app
├── config.py          Reads the .env file
├── middleware.py      CORS and security headers
├── api/v1/            Endpoints (posts.py for reading, admin.py for writing)
├── schemas/           Request validation and JSON formats
├── services/          Rules of the blog
├── repositories/      Database queries
├── models/            Database tables
└── auth/, core/       Okta sign-in and token checks
```

## Pages

| Address | Page |
|---|---|
| `/` | List of posts. `/?search=react&page=2` shows a search and a later page. |
| `/posts/:postSlug` | One post with its comments |
| `/posts/new` | Write a post (users) |
| `/posts/:postId/edit` | Edit your own post (users) |
| `/posts/:postId/preview` | A post before it is approved (its writer and post moderators) |
| `/manage-posts` | Your own posts (users), or the posts to approve (post moderators) |
| `/comments` | Comments to approve (post moderators) |
| `/signup` | Okta's sign-up form, with Okta's own page as a fallback |
| `/auth/user/callback` | Okta returns here after a User Login |
| `/auth/agent/callback` | Okta returns here after an Agent Login |
| `/auth/admin/callback` | Okta returns here after a Post Moderator Login |

A slug is the readable, unique part of an address, such as `my-first-post`. Readers use it because the public API finds posts by slug. Editing and the preview use the number (`id`) of the post.

## API endpoints this app uses

| Method | Address | Purpose | Access token |
|---|---|---|---|
| GET | `/api/v1/posts?search=&page=1&page_size=10` | List and search | No |
| GET | `/api/v1/posts/{slug}` | Read one post | No |
| GET | `/api/v1/me/posts?page=1&page_size=10` | List your own posts | User |
| GET | `/api/v1/me/posts/{id}` | Read your own post, also before it is approved | User |
| POST | `/api/v1/me/posts` | Write a post | User |
| PUT | `/api/v1/me/posts/{id}` | Change your own post | User |
| DELETE | `/api/v1/me/posts/{id}` | Delete your own post, answers `204` without content | User |
| POST | `/api/v1/me/images` | Upload a cover image (form field `file`), answers with its path | User |
| GET | `/api/v1/admin/posts?status=draft&page=1&page_size=10` | List the posts that wait for approval | Admin |
| GET | `/api/v1/admin/posts/{id}` | Read any post | Admin |
| POST | `/api/v1/admin/posts/{id}/publish` | Approve a post | Admin |
| DELETE | `/api/v1/admin/posts/{id}` | Delete any post | Admin |
| GET | `/api/v1/posts/{slug}/comments` | Read the approved comments on a post | No |
| POST | `/api/v1/posts/{slug}/comments` | Write a comment, or answer as post moderator | User or Admin |
| DELETE | `/api/v1/comments/{id}` | Delete your own comment | User |
| GET | `/api/v1/me` | Find out which comments are your own | User |
| GET | `/api/v1/admin/comments?is_hidden=true&page=1&page_size=20` | List the comments that wait for approval | Admin |
| POST | `/api/v1/admin/comments/{id}/show` | Approve a comment | Admin |
| DELETE | `/api/v1/admin/comments/{id}` | Delete any comment | Admin |
| GET | `/auth/user/login`, `/auth/user/callback` | User Login with Okta | No |
| POST | `/auth/user/signup` | Start a sign-up for Okta's form | No |
| GET | `/auth/agent/login`, `/auth/agent/callback` | Agent Login with Okta | No |
| GET | `/auth/admin/login`, `/auth/admin/callback` | Post Moderator Login with Okta | No |
| POST | `/agents/messages`, in the MCP project | Send a message to the AI agents | User |
| POST | `/agents/decision`, in the MCP project | Approve or cancel a change that the agents proposed | User |

The search looks in the title, the summary and the content.

### Write a post

`POST /api/v1/me/posts` with the header `Authorization: Bearer <token>`:

```json
{
  "title": "My first post",
  "summary": "A short introduction.",
  "content": "Hello **world**!",
  "cover_image": null,
  "tags": ["React"]
}
```

Answer, status `201`:

```json
{
  "id": 1,
  "title": "My first post",
  "slug": "my-first-post",
  "summary": "A short introduction.",
  "cover_image": null,
  "status": "draft",
  "author_name": "Your name",
  "tags": [{ "name": "React", "slug": "react" }],
  "published_at": null,
  "created_at": "2026-12-29T21:20:00.000000Z",
  "updated_at": "2026-12-29T21:20:00.000000Z",
  "content": "Hello **world**!"
}
```

`draft` means that the post waits for approval. After that, the status is `published`. Changing a post sends the same fields and gets the same kind of answer with status `200`. A changed post waits for approval again. Reading one post also returns this format.

### List posts

`GET /api/v1/posts?search=first&page=1&page_size=10` returns the posts without `content`:

```json
{
  "data": [{ "id": 1, "title": "My first post", "slug": "my-first-post", "...": "..." }],
  "total": 1,
  "page": 1,
  "page_size": 10
}
```

### Errors

Every error has the same format. `details` is only there when a field is invalid.

```json
{
  "error": {
    "message": "Validation failed",
    "code": "VALIDATION_ERROR",
    "status": 422,
    "details": [{ "field": "body.title", "message": "String should have at least 1 character" }]
  }
}
```

## The chat window

Everyone sees the button **Ask the assistant** on every page. Anyone can ask about the policies and the published posts without signing in, up to the limits set in the `genai_blog_mcp` project. Post moderators ask as visitors, too. After signing in, users and agents can also let the AI write a post, add a comment and delete their own posts. A visitor who asks for that gets a login button. It shows every change with buttons first, and nothing happens until the person approves it. The chat sends its messages only to the two `/agents` addresses above. The web server passes them on to the `genai_blog_mcp` project at port 8100, where the AI agents use the blog through the MCP tools. Its `docs/chat-agents.md` explains the setup.

Pictures in the chat are shown as text, because loading one could send private text to another website.

## How signing in works

The website has three logins:

- **User Login** is for people who write posts and comments.
- **Agent Login** is for people who help to run the blog. So far they can do the same as users.
- **Post Moderator Login** is for people who approve or delete posts and comments, and answer readers. They don't write posts. The backend calls a post moderator `admin`, so its addresses contain that word.

All work the same way. In the addresses below, `<role>` is `user`, `agent` or `admin`.

1. The login button opens `/auth/<role>/login?redirect=true`. The web server (nginx in Docker, or Vite during development) passes this on to FastAPI, which sends the browser to Okta.
2. After the password, Okta opens `/auth/<role>/callback` with a one-time code. That is a page of this app.
3. The page gives the code to FastAPI and receives an access token.
4. The token stays in `sessionStorage` until the tab is closed or the token expires. Every request that needs a sign-in sends it.

Only members of the backend's Okta admin group can use the Post Moderator Login, and only members of its agent group the Agent Login.

New users create their account in Okta's form on `/signup`. The page loads the form (Okta's Sign-In Widget) from Okta's server, with a fixed version and a hash that the browser checks. What people type goes to Okta directly, so the blog never sees their password. The form needs four settings in Okta, see step 10 of the backend's `doc/okta-setup.md`. Nobody can become an agent or a post moderator there.

## If something doesn't work

| Problem | Solution |
|---|---|
| "Can't reach the blog server" | Check http://localhost:8000/health. If it works, check `ALLOWED_ORIGINS` in the backend's `.env`, then run `docker compose up -d` there. |
| Okta says the `redirect_uri` is wrong | Compare the address in Okta with step 2. Every character must match. |
| "This sign-in is no longer valid" | Start again from http://localhost:5173, not from port 8000. |
| "The form can't be shown here right now" on `/signup` | Check the settings for the form in step 10 of the backend's `doc/okta-setup.md`. The browser's console shows Okta's reason. |
| Port 5173 is in use, or changes don't appear | The container and `npm run dev` may both be running. Stop one of them. The port is fixed because Okta knows it. |

## Before you put it online

The container is set up for your own computer. On a real server, also:

- build with the public address of the API in `VITE_API_BASE_URL`
- change the address of FastAPI in `nginx.conf`
- use HTTPS, and change `BASE_URL`, `ALLOWED_ORIGINS` and the addresses in Okta to match
