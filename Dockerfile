FROM node:24-bookworm-slim AS build
WORKDIR /site
ENV ASTRO_TELEMETRY_DISABLED=1
COPY package.json package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY . .
ARG BUILD_SCRIPT=release
RUN npm test && npm run check && npm run "$BUILD_SCRIPT"

FROM scratch AS export
COPY --from=build /site/dist/ /
