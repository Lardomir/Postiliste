FROM node:24-trixie AS production

WORKDIR /app

ENV NODE_ENV=production

COPY package.json package-lock.json ./
COPY .husky/install.mjs .husky/install.mjs

RUN npm ci --omit=dev

COPY --chown=node:node server.js library.js validation.js chinook.db ./
COPY --chown=node:node views/ ./views/
COPY --chown=node:node db/ ./db/

RUN chown node:node /app && chmod u+rw chinook.db

USER node

EXPOSE 3000

CMD ["node", "server.js"]


FROM production AS test

USER root

ENV NODE_ENV=test
ENV CI=true
ENV HUSKY=0

RUN npm ci --include=dev

COPY --chown=node:node tests/ ./tests/

USER node

CMD ["npm", "test", "--", "--runInBand"]


FROM production AS runtime