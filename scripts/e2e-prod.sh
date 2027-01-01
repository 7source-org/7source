#!/usr/bin/env bash
# E2E against a production build (`next build` + `next start`), as the CI does: no page compiles on first access.
# Arguments go to Playwright (`npm run test:e2e:prod -- tests/e2e/specs/home.spec.ts`). Pass `--no-build` to reuse the
# existing `.next` build when only `tests/e2e/` changed or when repeating specs. E2E_PORT changes the port (3100).
set -euo pipefail

# One run at a time per checkout: a second one would rebuild `.next` under the first.
LOCK_FILE="${TMPDIR:-/tmp}/7source-e2e-$(pwd | cksum | cut -d' ' -f1).lock"
exec 9> "${LOCK_FILE}"
if ! flock -n 9; then
    echo "Another test:e2e:prod run is in progress in this checkout: wait for it to finish." >&2
    exit 1
fi

SKIP_BUILD=0
PW_ARGS=()
for arg in "$@"; do
    case "${arg}" in
        --no-build) SKIP_BUILD=1 ;;
        # A second `--` would make Playwright ignore the specs and options after it and run the whole suite
        --) ;;
        *) PW_ARGS+=("${arg}") ;;
    esac
done

PORT="${E2E_PORT:-3100}"
BASE_URL="http://localhost:${PORT}"

# Never take over a server someone else started (another project, or your own)
if (echo > "/dev/tcp/127.0.0.1/${PORT}") 2>/dev/null; then
    echo "Port ${PORT} is in use (it may belong to another project): set E2E_PORT to a free one." >&2
    exit 1
fi

if [[ "${SKIP_BUILD}" == "0" ]]; then
    npm run build
elif [[ ! -f .next/BUILD_ID ]]; then
    echo "--no-build requested, but there is no production build: run without --no-build first." >&2
    exit 1
fi

# Its own process group (setsid): `next start` forks, and the whole group is stopped together. 9>&-: the server never
# holds the lock.
setsid npx next start --port "${PORT}" > .next/e2e-server.log 2>&1 9>&- &
SERVER_PID=$!
# Stopped however the run ends (success, failure, Ctrl+C)
trap 'kill -TERM -- "-${SERVER_PID}" 2>/dev/null || true; wait "${SERVER_PID}" 2>/dev/null || true' EXIT

for _ in $(seq 1 60); do
    curl -fs "${BASE_URL}" > /dev/null && break
    kill -0 "${SERVER_PID}" 2>/dev/null || { cat .next/e2e-server.log >&2; exit 1; }
    sleep 1
done
curl -fs "${BASE_URL}" > /dev/null || { echo "The server did not answer in 60s (.next/e2e-server.log)." >&2; exit 1; }

E2E_BASE_URL="${BASE_URL}" npx playwright test ${PW_ARGS[@]+"${PW_ARGS[@]}"}
