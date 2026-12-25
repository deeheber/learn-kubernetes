#!/usr/bin/env bash
# Turns on the Gateway API for an EKS Auto Mode cluster, with AWS managing the
# CRDs. The Terraform EKS module can't set this yet, so it runs after apply.
# Safe to run again: it does nothing if the setting is already on.
set -euo pipefail

cluster="$1"
region="$2"

current=$(aws eks describe-cluster --name "$cluster" --region "$region" \
  --query 'cluster.kubernetesNetworkConfig.elasticLoadBalancing.gatewayApi.crds.managed' --output text)

if [ "$current" != "True" ]; then
  aws eks update-cluster-config --name "$cluster" --region "$region" \
    --kubernetes-network-config '{"elasticLoadBalancing":{"enabled":true,"gatewayApi":{"crds":{"managed":true}}}}' \
    --query 'update.status' --output text
  aws eks wait cluster-active --name "$cluster" --region "$region"
fi

echo "Waiting for the Gateway API CRDs..."
for _ in $(seq 60); do
  if kubectl get crd gateways.gateway.networking.k8s.io loadbalancerconfigurations.gateway.k8s.aws >/dev/null 2>&1; then
    kubectl wait --for=condition=Established --timeout=120s \
      crd/gateways.gateway.networking.k8s.io crd/loadbalancerconfigurations.gateway.k8s.aws
    exit 0
  fi
  sleep 10
done
echo "Gateway API CRDs did not appear within 10 minutes" >&2
exit 1
