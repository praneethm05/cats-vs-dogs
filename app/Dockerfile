FROM node:22-alpine
ARG APP_VERSION=dev
ENV APP_VERSION=$APP_VERSION
WORKDIR /app
COPY package.json app.js server.js ./
COPY public ./public
EXPOSE 3000
USER node
CMD ["node", "server.js"]
