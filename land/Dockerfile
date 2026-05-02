# Stage 1: build static site with Hugo from source.
# Theme is included via git submodules or already vendored in themes/.
FROM klakegg/hugo:0.111.3-ext-alpine AS builder
WORKDIR /src
COPY site/ .
RUN hugo --minify

# Stage 2: serve static via Caddy.
FROM caddy
COPY --from=builder /src/public /usr/share/caddy
