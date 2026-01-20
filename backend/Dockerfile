FROM node:20-alpine

WORKDIR /usr/src/app

COPY package.json ./

RUN npm install

COPY tsconfig.json ./
COPY src ./src

ENV PORT=3000

EXPOSE 3000

CMD ["npm", "run", "start:dev"]
