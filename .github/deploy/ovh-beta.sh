#!/usr/bin/env bash
set -euo pipefail

: "${OVH_SFTP_USER:?Configure OVH_SFTP_USER in the beta-ovh environment}"
: "${OVH_SFTP_KNOWN_HOSTS:?Configure OVH_SFTP_KNOWN_HOSTS in the beta-ovh environment}"
: "${LFTP_PASSWORD:?Configure OVH_SFTP_PASSWORD in the beta-ovh environment}"

[[ "$OVH_SFTP_USER" =~ ^[a-zA-Z0-9_-]+$ ]] || { echo 'Invalid OVH SFTP login' >&2; exit 1; }
test -s dist/index.html
test -s dist/pagefind/pagefind.js
test -s dist/404.html

install -d -m 700 ~/.ssh
printf '%s\n' "$OVH_SFTP_KNOWN_HOSTS" > ~/.ssh/ovh-beta-known-hosts
ssh_options='ssh -a -x -o ConnectTimeout=10 -o ServerAliveInterval=10 -o ServerAliveCountMax=2 -o StrictHostKeyChecking=yes -o UserKnownHostsFile=~/.ssh/ovh-beta-known-hosts -o GlobalKnownHostsFile=/dev/null'
host='ssh.cluster120.hosting.ovh.net'

run_sftp() {
  local deadline=$1
  timeout --kill-after=5s "$deadline" lftp --norc -c "
    set cmd:fail-exit yes
    set net:timeout 20
    set net:max-retries 3
    set sftp:auto-confirm no
    set sftp:connect-program \"$ssh_options\"
    open --env-password -u $OVH_SFTP_USER sftp://$host
    $2
  "
}

# Check the login directory before mirroring with deletions.
if ! beta_root="$(run_sftp 60s 'cat .fdc85-beta-root')"; then
  echo 'Refusing deployment: could not read the SFTP directory marker' >&2
  exit 1
fi
if [[ "$beta_root" != "${ASTRO_SITE#https://}" ]]; then
  echo 'Refusing deployment: expected .fdc85-beta-root in the SFTP login directory' >&2
  exit 1
fi

install -m 644 .github/deploy/ovh-beta.htaccess dist/.htaccess
rm -f dist/_redirects
printf '%s\n' "$GITHUB_SHA" > dist/deployed-revision.txt
run_sftp 8m '
  set xfer:use-temp-file yes
  mirror --reverse --delete --no-perms --parallel=4 --exclude-glob .fdc85-beta-root --exclude-glob deployed-revision.txt dist .
  put dist/deployed-revision.txt -o deployed-revision.txt
'

deployed_revision="$(curl --fail --silent --show-error --retry 4 --retry-all-errors \
  --max-time 20 "$ASTRO_SITE/deployed-revision.txt?rev=$GITHUB_SHA")"
if [[ "$deployed_revision" != "$GITHUB_SHA" ]]; then
  echo 'The beta URL is not serving the deployed revision' >&2
  exit 1
fi
curl --fail --silent --show-error --max-time 20 --output /dev/null "$ASTRO_SITE/"
