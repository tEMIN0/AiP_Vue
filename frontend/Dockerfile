# Build stage
FROM node:18-alpine as build-stage

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

RUN npm run build

# Production stage
FROM node:18-alpine as production-stage

WORKDIR /app

COPY package*.json ./

RUN npm install --production

COPY --from=build-stage /app/dist ./dist

# Install serve to run the production build
RUN npm install -g serve

EXPOSE 8080

CMD ["serve", "-s", "dist", "-l", "8080"]
