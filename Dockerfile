# syntax=docker/dockerfile:1

FROM node:22-alpine AS build

WORKDIR /app

COPY package.json package-lock.json ./
RUN npm ci

COPY . .

# Prod images use /dron/. Develop images use /dron-dev/.
# The browser never receives an auth host. Nginx proxies /api.
ARG VITE_BASE=/dron/
ENV VITE_BASE=$VITE_BASE
RUN npm run build

FROM nginxinc/nginx-unprivileged:1.27-alpine AS runtime

ENV API_UPSTREAM=auth.dron-wars-auth.svc.cluster.local:8080

USER root
RUN rm -f /etc/nginx/conf.d/default.conf
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY --from=build /app/dist /usr/share/nginx/html
USER nginx

EXPOSE 8080
