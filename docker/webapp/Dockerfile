FROM node:24-trixie

WORKDIR /app

ENV NODE_ENV=production

COPY package.json package-lock.json ./
COPY .husky/install.mjs .husky/install.mjs

RUN npm ci --omit=dev

COPY --chown=node:node server.js library.js validation.js chinook.db ./
COPY --chown=node:node views/ ./views/

RUN chown node:node /app && chmod u+rw chinook.db

USER node

EXPOSE 3000

CMD ["node", "server.js"]