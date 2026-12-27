FROM node:24-alpine AS derleme
WORKDIR /uygulama
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
# API aynı adresin altında: tarayıcı yalnız nginx ile konuşur
RUN VITE_API_ADRESI=/api npm run build

FROM nginx:1.30-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=derleme /uygulama/dist /usr/share/nginx/html
