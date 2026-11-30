FROM nginx:1.31.10-alpine
# Pull Alpine security fixes released after the base image was built (Trivy fails on fixable CRITICAL)
RUN apk upgrade --no-cache
COPY nginx.conf /etc/nginx/nginx.conf
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s CMD wget -qO- http://localhost:8080/health || exit 1
