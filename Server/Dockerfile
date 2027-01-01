FROM node:24-alpine
WORKDIR /app
COPY server.cjs ws-license.txt ./
RUN mkdir /data && chown node:node /data
ENV HOST=0.0.0.0 PORT=8080 SCORE_FILE=/data/scores.json
USER node
EXPOSE 8080
CMD ["node","server.cjs"]
