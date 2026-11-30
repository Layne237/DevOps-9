# api-gateway

| | |
|---|---|
| Owner | **SONG MARTIN ARIEL EUDES** (`song`) |
| Port | 8080 |
| Stack | NGINX |

Routes `/api/<resource>/...` to the owning service (see `nginx.conf`) and serves the web app on `/`.
Rate limit: 20 requests/s per IP, burst 40. Upload limit: 10 MB.

To do (FR-A02): validate the JWT on protected routes with `auth_request` to `auth-service`.

Check the config: `docker run --rm -v $PWD/nginx.conf:/etc/nginx/nginx.conf:ro nginx:1.31.10-alpine nginx -t`
