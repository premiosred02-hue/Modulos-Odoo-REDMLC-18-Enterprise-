# Build stage
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

# Production stage
FROM nginx:alpine
# Copiar configuración custom de Nginx para Single Page Applications (React/Vite)
COPY nginx.conf /etc/nginx/conf.d/default.conf
# Copiar archivos compilados
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
