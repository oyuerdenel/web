FROM node:20-alpine AS base

COPY ./ca-certificates/bogd-lan.crt /usr/local/share/ca-certificates/
RUN cat /usr/local/share/ca-certificates/bogd-lan.crt >> /etc/ssl/certs/ca-certificates.crt
RUN apk add --no-cache \
  g++ make py3-pip libc6-compat ca-certificates
WORKDIR /app
COPY package.json package-lock.json ./
EXPOSE 3000
RUN update-ca-certificates
ARG NODE_EXTRA_CA_CERTS=/etc/ssl/certs/ca-certificates.crt
RUN npm install -g npm@10.5.2
RUN npm ci
RUN npx next telemetry disable

FROM base AS prep
WORKDIR /app
COPY . .

FROM prep AS builder
RUN npm run build

FROM base AS production
WORKDIR /app

ENV NODE_ENV=production

RUN addgroup -g 1001 -S nodejs
RUN adduser -S nextjs -u 1001
USER nextjs

COPY --from=builder --chown=nextjs:nodejs /app/.next ./.next
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/package-lock.json ./package-lock.json
COPY --from=builder /app/public ./public
COPY --from=builder /app/.env* ./

CMD npm start

FROM base AS dev
ENV NODE_ENV=development
#RUN npm set strict-ssl=false
#RUN npm config set cafile "/usr/local/share/ca-certificates/bogd-lan.crt"
#RUN npm config set registry http://registry.npmjs.org/
ARG NODE_EXTRA_CA_CERTS=/etc/ssl/certs/ca-certificates.crt
RUN npm install
COPY . .
CMD npm run dev