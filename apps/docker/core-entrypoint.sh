#!/bin/bash
# Runs engine + dbstorage; if either exits, stop the other and exit non-zero so
# the container stops and the EngineContainer Durable Object restarts it.
set -u

bun /app/dist/engine/index.js &
ENGINE_PID=$!
bun /app/dist/dbstorage/index.js &
STORAGE_PID=$!

shutdown() {
  kill -TERM "$ENGINE_PID" "$STORAGE_PID" 2>/dev/null
  wait
  exit 0
}
trap shutdown TERM INT

wait -n "$ENGINE_PID" "$STORAGE_PID"
STATUS=$?
echo "core: a process exited with status $STATUS; stopping container" >&2
kill -TERM "$ENGINE_PID" "$STORAGE_PID" 2>/dev/null
wait
exit "${STATUS:-1}"
