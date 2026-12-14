FROM node:22-alpine AS build
ARG NEXT_PUBLIC_API_URL=https://192.168.1.35:3001
ENV NEXT_PUBLIC_API_URL=$NEXT_PUBLIC_API_URL
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY monitorio-lotes-web/package.json ./monitorio-lotes-web/package.json
COPY monitoreo-lotes-api/package.json ./monitoreo-lotes-api/package.json
RUN pnpm install --frozen-lockfile --filter monitorio-lotes...
COPY monitorio-lotes-web ./monitorio-lotes-web
WORKDIR /app/monitorio-lotes-web
RUN pnpm build

FROM node:22-alpine AS runtime
ENV NODE_ENV=production HOSTNAME=0.0.0.0 PORT=3000
WORKDIR /app
RUN corepack enable
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/monitorio-lotes-web/node_modules ./monitorio-lotes-web/node_modules
COPY --from=build /app/monitorio-lotes-web ./monitorio-lotes-web
WORKDIR /app/monitorio-lotes-web
EXPOSE 3000
CMD ["node", "server-https.mjs"]
