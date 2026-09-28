#!/usr/bin/env bash
set -Eeuo pipefail

readonly project_dir="/home/muhammad/rintha-portfolio"
readonly deploy_script="${project_dir}/deploy/deploy-from-github.sh"
readonly ssh_dir="${HOME}/.ssh"
readonly key_file="${ssh_dir}/rintha_github_actions"
readonly authorized_keys="${ssh_dir}/authorized_keys"
readonly key_comment="rintha-github-actions"

if [[ ${USER} != "muhammad" ]]; then
    echo "Run this script as the muhammad user, without sudo." >&2
    exit 1
fi

if [[ ! -x ${deploy_script} ]]; then
    echo "The deployment script is missing or is not executable: ${deploy_script}" >&2
    exit 1
fi

install -d -m 0700 "${ssh_dir}"
touch "${authorized_keys}"
chmod 0600 "${authorized_keys}"

if [[ ! -f ${key_file} ]]; then
    ssh-keygen \
        -q \
        -t ed25519 \
        -N '' \
        -C "${key_comment}" \
        -f "${key_file}"
    chmod 0600 "${key_file}"
    chmod 0644 "${key_file}.pub"
fi

readonly public_key="$(<"${key_file}.pub")"
readonly restricted_key="restrict,command=\"${deploy_script}\" ${public_key}"
readonly temporary_keys="$(mktemp "${ssh_dir}/authorized_keys.XXXXXX")"
trap 'rm -f "${temporary_keys}"' EXIT

grep -vE "[[:space:]]${key_comment}$" "${authorized_keys}" > "${temporary_keys}" || true
printf '%s\n' "${restricted_key}" >> "${temporary_keys}"
chmod 0600 "${temporary_keys}"
mv "${temporary_keys}" "${authorized_keys}"
trap - EXIT

echo "Restricted deployment access is installed."
echo "Add the following file contents as the GitHub Actions secret DEPLOY_SSH_KEY:"
echo "  ${key_file}"
echo "After adding the secret, securely remove the private key from this server:"
echo "  shred -u ${key_file}"
