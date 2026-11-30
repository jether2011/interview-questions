# NestJS api — monorepo-aware build.
FROM node:22-alpine AS build
WORKDIR /repo
COPY package.json package-lock.json tsconfig.base.json ./
COPY packages/config packages/config
COPY packages/content-types packages/content-types
COPY apps/api apps/api
RUN npm ci
RUN npm run build --workspace @jinterview/content-types
RUN npm run build --workspace @jinterview/api

FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /repo
COPY package.json package-lock.json ./
COPY apps/api/package.json apps/api/package.json
RUN npm ci --omit=dev --workspace @jinterview/api --include-workspace-root=false || npm ci --omit=dev
COPY --from=build /repo/apps/api/dist apps/api/dist
COPY --from=build /repo/packages packages
USER node
EXPOSE 4000
CMD ["node", "apps/api/dist/main.js"]
