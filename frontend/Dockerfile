# CONSTRUCCION
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .

# Generacion de la carpeta /dist con el codigo minificado y optimizado para produccion
RUN npm run build

# SERVIDOR DE PRODUCCION (nginx)
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html

# Copia de archivo propio de configuracion de Nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]