FROM node:18-alpine

WORKDIR /app

COPY package*.json ./

RUN npm install

COPY . .

# Create necessary directories
RUN mkdir -p /app/uploads/projects /app/data

# Set environment variables
ENV PORT=5000
ENV DB_PATH=/app/data/database.sqlite

EXPOSE 5000

CMD ["npm", "start"]
