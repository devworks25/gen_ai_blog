FROM node:22-alpine AS build

WORKDIR /site

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Vite writes this address into the finished website, so a change needs a new build.
ARG VITE_API_BASE_URL
RUN npm run build

# Only the finished website and a small web server, without Node or the source code.
FROM nginxinc/nginx-unprivileged:stable-alpine

# The image fills in the settings when it starts, because the file is in this folder.
COPY nginx.conf /etc/nginx/templates/default.conf.template
COPY --from=build --chown=nginx /site/dist /usr/share/nginx/html
