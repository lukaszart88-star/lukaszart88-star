FROM apify/actor-node:22
COPY --chown=myuser:myuser package.json ./
RUN npm install --omit=dev --no-audit --no-fund
COPY --chown=myuser:myuser core.mjs actor.mjs ./
CMD ["node","actor.mjs"]
