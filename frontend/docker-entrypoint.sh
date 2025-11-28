#!/bin/bash
set -e

find "/usr/share/nginx/html" -type f -exec sed -i "s|BACKEND_BASE_URI_PLACEHOLDER|${VITE_BACKEND_BASE_URI}|g" {} +

# Start service
nginx -g "daemon off;"
