FROM node:24-alpine3.23

RUN echo 'http://alpinelinux.c3sl.ufpr.br/v3.23/main' > /etc/apk/repositories
RUN echo 'http://alpinelinux.c3sl.ufpr.br/v3.23/community' >> /etc/apk/repositories

RUN apk add -U bash build-base yaml-dev

ARG UID=1000
ARG GID=1000

USER "${UID}:${GID}"

WORKDIR /app

COPY --chown="${UID}:${GID}" ./src/package*.json .

RUN npm i --frozen-lockfile

COPY --chown="${UID}:${GID}" ./src/ .

EXPOSE 5000

CMD ["npm", "run", "start"]
