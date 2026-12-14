FROM node:22-alpine AS build
WORKDIR /app
RUN corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY monitorio-lotes-web/package.json ./monitorio-lotes-web/package.json
COPY monitoreo-lotes-api/package.json ./monitoreo-lotes-api/package.json
RUN pnpm install --frozen-lockfile --filter monitoreo-lotes-api...
COPY monitoreo-lotes-api ./monitoreo-lotes-api
WORKDIR /app/monitoreo-lotes-api
RUN pnpm build

FROM node:22-alpine AS runtime
ENV NODE_ENV=production PORT=3001
WORKDIR /app
RUN corepack enable
COPY --from=build /app/node_modules ./node_modules
COPY --from=build /app/monitoreo-lotes-api/node_modules ./monitoreo-lotes-api/node_modules
COPY --from=build /app/monitoreo-lotes-api/package.json ./monitoreo-lotes-api/package.json
COPY --from=build /app/monitoreo-lotes-api/dist ./monitoreo-lotes-api/dist
COPY --from=build /app/monitoreo-lotes-api/drizzle ./monitoreo-lotes-api/drizzle
COPY --from=build /app/monitoreo-lotes-api/assets ./monitoreo-lotes-api/assets
WORKDIR /app/monitoreo-lotes-api
EXPOSE 3001
CMD ["node", "dist/main.js"]
