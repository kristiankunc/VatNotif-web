FROM node:26.14.0-alpine@sha256:454d0b047f8c94058fee4e5c4c05c6ff84eb61989321c334cbb6f343f295a9eb AS builder
WORKDIR /app
COPY package*.json ./
COPY prisma ./prisma/
COPY prisma.config.ts .
RUN apk add --no-cache openssl openssl-dev
RUN npm ci
RUN npx prisma generate
COPY . .
RUN npm run build
RUN npm prune --production

FROM node:26.14.0-alpine@sha256:454d0b047f8c94058fee4e5c4c05c6ff84eb61989321c334cbb6f343f295a9eb
WORKDIR /app
RUN apk add --no-cache openssl openssl-dev
COPY --from=builder /app/build build/
COPY --from=builder /app/node_modules node_modules/
COPY --from=builder /app/prisma prisma/
COPY --from=builder /app/prisma.config.ts prisma.config.ts
COPY package.json .
EXPOSE 3000
ENV NODE_ENV=production
CMD npx prisma migrate deploy && node build