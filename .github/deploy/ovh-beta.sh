#!/usr/bin/env bash
set -euo pipefail

: "${OVH_SFTP_USER:?Configure OVH_SFTP_USER in the beta-ovh environment}"
: "${OVH_SFTP_KNOWN_HOSTS:?Configure OVH_SFTP_KNOWN_HOSTS in the beta-ovh environment}"
: "${LFTP_PASSWORD:?Configure OVH_SFTP_PASSWORD in the beta-ovh environment}"

[[ "$OVH_SFTP_USER" == 'chasseurde-ghbeta' ]] || { echo 'Refusing deployment: expected the dedicated beta SFTP account' >&2; exit 1; }
test -s dist/index.html
test -s dist/pagefind/pagefind.js
test -s dist/_redirects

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

node .github/deploy/ovh-htaccess.mjs
cat .github/deploy/ovh-beta.htaccess >> dist/.htaccess
printf '%s\n' "$GITHUB_SHA" > dist/deployed-revision.txt
echo 'Starting SFTP synchronization'
sftp_started=$SECONDS
state_dir="$(mktemp -d .ovh-beta.XXXXXXXX)"
trap 'rm -f "$state_dir"/{previous.tmp,previous.json,manifest.json,unchanged.rx,dirty}; rmdir "$state_dir"' EXIT
manifest='.ht-fdc85-deploy-manifest.json'
if [[ "${OVH_FULL_SYNC:-}" == 'true' ]]; then
  echo 'Full synchronization requested'
elif run_sftp 30s "get $manifest -o $state_dir/previous.tmp"; then
  mv "$state_dir/previous.tmp" "$state_dir/previous.json"
else
  echo 'Remote manifest unavailable; synchronizing all files'
fi
node .github/deploy/ovh-beta-manifest.mjs "$state_dir"

# Invalidate the old manifest before modifying files, so an interrupted run cannot skip them next time.
: > "$state_dir/dirty"
run_sftp 8m "
  set xfer:use-temp-file yes
  put $state_dir/dirty -o $manifest
  mirror --verbose=1 --reverse --delete --no-perms --parallel=4 --transfer-all --exclude-rx-from $state_dir/unchanged.rx --exclude-glob deployed-revision.txt --exclude-glob $manifest dist .
  put dist/deployed-revision.txt -o deployed-revision.txt
  put $state_dir/manifest.json -o $manifest
"
echo "SFTP synchronization and revision upload: $((SECONDS - sftp_started)) s"

http_started=$SECONDS
http_check=(curl --fail --silent --show-error --max-time 20 --user-agent 'FDC85-Beta-Deploy/1.0')
deployed_revision="$("${http_check[@]}" --retry 4 --retry-all-errors \
  "$ASTRO_SITE/deployed-revision.txt?rev=$GITHUB_SHA")"
if [[ "$deployed_revision" != "$GITHUB_SHA" ]]; then
  echo 'The beta URL is not serving the deployed revision' >&2
  exit 1
fi
"${http_check[@]}" --output /dev/null "$ASTRO_SITE/"

check_redirect() {
  local source=$1 expected=$2 actual
  actual="$("${http_check[@]}" --output /dev/null --write-out '%{http_code} %{redirect_url}' "$ASTRO_SITE$source")"
  if [[ "$actual" != "$expected" ]]; then
    echo "Unexpected redirect for $source: $actual (expected $expected)" >&2
    return 1
  fi
}
check_redirect '/je-veux-devenir-chasseur/passer-son-permis/' "301 $ASTRO_SITE/mes-demarches/passer-mon-permis/"
check_redirect '/fdc85-missing-page-probe' "302 $ASTRO_SITE/"
echo "HTTPS verification: $((SECONDS - http_started)) s"
