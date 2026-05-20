
FROM node:20-alpine
WORKDIR /app
COPY package.json ./
RUN npm i --omit=dev
COPY index.js ./
EXPOSE 9400
CMD ["node","index.js"]
