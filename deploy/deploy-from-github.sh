#!/usr/bin/env bash
set -Eeuo pipefail

readonly project_dir="/home/muhammad/rintha-portfolio"
readonly expected_origin="git@github.com:rintha/rintha.github.io.git"
readonly health_url="http://127.0.0.1:8091/"

if [[ ! ${SSH_ORIGINAL_COMMAND:-} =~ ^deploy[[:space:]]([0-9a-f]{40})$ ]]; then
    echo "Rejected: expected 'deploy <40-character commit SHA>'." >&2
    exit 1
fi
readonly requested_sha="${BASH_REMATCH[1]}"

exec 9>"/tmp/rintha-portfolio-deploy.lock"
if ! flock -n 9; then
    echo "Rejected: another portfolio deployment is in progress." >&2
    exit 1
fi

cd "${project_dir}"

if [[ $(git remote get-url origin) != "${expected_origin}" ]]; then
    echo "Rejected: the origin repository does not match ${expected_origin}." >&2
    exit 1
fi

if [[ $(git branch --show-current) != "main" ]]; then
    echo "Rejected: the server checkout is not on main." >&2
    exit 1
fi

if [[ -n $(git status --porcelain --untracked-files=no) ]]; then
    echo "Rejected: the server checkout has uncommitted tracked changes." >&2
    exit 1
fi

git fetch --quiet origin main
readonly origin_sha="$(git rev-parse refs/remotes/origin/main)"
readonly current_sha="$(git rev-parse HEAD)"

if [[ ${requested_sha} != "${origin_sha}" ]]; then
    echo "Rejected: requested commit is not the current origin/main commit." >&2
    exit 1
fi

if ! git merge-base --is-ancestor "${current_sha}" "${requested_sha}"; then
    echo "Rejected: deployment would not be a fast-forward update." >&2
    exit 1
fi

git merge --ff-only "${requested_sha}"
curl --fail --silent --show-error --max-time 10 "${health_url}" >/dev/null

echo "Deployed ${requested_sha} to rintha.in successfully."
