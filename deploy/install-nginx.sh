#!/usr/bin/env bash
set -euo pipefail

if [[ ${EUID} -ne 0 ]]; then
    echo "Run this installer with sudo." >&2
    exit 1
fi

project_dir="/home/muhammad/rintha-portfolio"
source_config="${project_dir}/deploy/nginx/rintha.in.conf"
available_config="/etc/nginx/sites-available/rintha.in.conf"
enabled_config="/etc/nginx/sites-enabled/rintha.in.conf"

if [[ ! -f "${source_config}" ]]; then
    echo "Missing ${source_config}" >&2
    exit 1
fi

if [[ -e "${available_config}" || -L "${enabled_config}" ]]; then
    echo "Refusing to overwrite an existing rintha.in Nginx configuration." >&2
    exit 1
fi

install -o root -g root -m 0644 "${source_config}" "${available_config}"
ln -s "${available_config}" "${enabled_config}"

cleanup_on_error() {
    rm -f "${enabled_config}" "${available_config}"
    nginx -t && systemctl reload nginx
}
trap cleanup_on_error ERR

nginx -t
systemctl reload nginx

certbot --nginx \
    --cert-name rintha.in \
    --domains rintha.in,www.rintha.in \
    --redirect \
    --non-interactive \
    --agree-tos \
    --register-unsafely-without-email

nginx -t
systemctl reload nginx
trap - ERR

echo "Nginx and TLS are configured for rintha.in and www.rintha.in."
