# Construa a partir da pasta compasso/ (o docker-compose.yml já faz isso):
#   docker compose -f servidor/docker-compose.yml up -d --build
FROM node:24-alpine
WORKDIR /app
COPY build.js ./
COPY src ./src
COPY servidor/server.js ./servidor/
COPY servidor/icons ./servidor/icons
RUN apk add --no-cache openssl && node build.js && mkdir -p /data && chown node:node /data
ENV PORT=1112 HTTPS_PORT=1113 HOST=0.0.0.0 DATA_DIR=/data NODE_NO_WARNINGS=1 IN_CONTAINER=1
VOLUME /data
EXPOSE 1112 1113
USER node
CMD ["node", "servidor/server.js"]
