# Construa a partir da pasta compasso/ (o docker-compose.yml já faz isso):
#   docker compose -f servidor/docker-compose.yml up -d --build
FROM node:24-alpine
WORKDIR /app
COPY build.js ./
COPY src ./src
COPY servidor/server.js ./servidor/
RUN node build.js && mkdir -p /data && chown node:node /data
ENV PORT=1112 HOST=0.0.0.0 DATA_DIR=/data NODE_NO_WARNINGS=1 IN_CONTAINER=1
VOLUME /data
EXPOSE 1112
USER node
CMD ["node", "servidor/server.js"]
