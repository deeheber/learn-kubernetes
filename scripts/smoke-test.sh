#!/usr/bin/env bash
# Installs the chart into the current kind cluster and checks the api answers.
# No feed key is needed: the worker never runs here, so the page is empty.
#   scripts/smoke-test.sh <chart-dir> <services-dir>
set -euo pipefail

chart="$1"
services="$2"
cluster="${KIND_CLUSTER:-kind}"
ns=smoke
port=18080

for svc in api worker; do
  docker build -q -t "score-$svc:0.1.0" "$services/$svc"
done
kind load docker-image score-api:0.1.0 score-worker:0.1.0 --name "$cluster"

kubectl create namespace "$ns"
kubectl -n "$ns" create secret generic postgres --from-literal=password="$(openssl rand -hex 16)"
kubectl -n "$ns" create secret generic feed --from-literal=key=not-used-in-ci

# Plain kind has no Gateway API, so the route is left out and a port-forward stands in.
helm install scores "$chart" -n "$ns" --set gateway.enabled=false --wait --timeout 3m

kubectl -n "$ns" port-forward svc/scores-api "$port:80" >/dev/null &
forward=$!
trap 'kill $forward 2>/dev/null || true' EXIT
sleep 3

curl --fail --silent --max-time 5 "http://127.0.0.1:$port/readyz"
echo
curl --fail --silent --max-time 5 "http://127.0.0.1:$port/api/games"
echo
curl --fail --silent --max-time 5 -o /dev/null "http://127.0.0.1:$port/"
echo "smoke test passed"
