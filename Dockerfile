# --- Build stage ---
FROM node:22-alpine AS build
WORKDIR /app

ENV HUSKY=0
COPY package*.json ./
RUN npm ci

COPY . .
RUN npm run build

# --- Runtime stage (static files served by nginx) ---
FROM nginx:alpine AS runtime
COPY --from=build /app/dist /usr/share/nginx/html
# Rendered by the nginx entrypoint (envsubst) using BACKEND_URL at container start.
COPY default.conf.template /etc/nginx/templates/default.conf.template
ENV BACKEND_URL=http://host.docker.internal:8080 \
    NGINX_ENVSUBST_FILTER=BACKEND_URL
EXPOSE 80
