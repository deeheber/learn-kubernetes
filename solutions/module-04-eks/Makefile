# One command up, one command down, per environment.
#   make bootstrap                 once per AWS account
#   make up ENV=staging            cluster, database, topic (about 20 minutes)
#   make images TAG=0.1.0          build and push both images
#   make deploy ENV=staging        install or upgrade the chart
#   make down ENV=staging          remove everything `up` and `deploy` made
#
# Everything from `make up` on costs money. See the cost callout in Module 4.

ENV      ?= staging
REGION   ?= us-west-2
TAG      ?= 0.1.0
INFRA    ?= infra
ENV_DIR  ?= $(INFRA)/envs/$(ENV)
CHART    ?= ../module-03-helm/chart/score-tracker
SERVICES ?= ../../project/services
SETUP    ?= cluster-setup
OUT      := $(CURDIR)/.generated

# A kubeconfig per environment, so nothing here can touch another cluster.
export KUBECONFIG := $(OUT)/$(ENV).kubeconfig

TF_BOOT := terraform -chdir=$(INFRA)/bootstrap
TF_ENV  := terraform -chdir=$(ENV_DIR)

.PHONY: bootstrap up kubeconfig images deploy down destroy-bootstrap

bootstrap:
	$(TF_BOOT) init -input=false
	$(TF_BOOT) apply -input=false -auto-approve -var region=$(REGION)

$(ENV_DIR)/backend.hcl:
	printf 'bucket = "%s"\nregion = "%s"\n' "$$($(TF_BOOT) output -raw state_bucket)" "$(REGION)" > $@

up: $(ENV_DIR)/backend.hcl
	$(TF_ENV) init -input=false -backend-config=backend.hcl
	$(TF_ENV) apply -input=false -auto-approve -var region=$(REGION)
	$(MAKE) kubeconfig
	scripts/enable-gateway-api.sh "$$($(TF_ENV) output -raw cluster_name)" $(REGION)
	kubectl apply -f $(SETUP)/
	kubectl wait --for=condition=Accepted --timeout=300s gatewayclass/eks-auto-alb

kubeconfig:
	mkdir -p $(OUT)
	aws eks update-kubeconfig --region $(REGION) --name "$$($(TF_ENV) output -raw cluster_name)" --alias $(ENV)

images:
	mkdir -p $(OUT)
	aws ecr get-login-password --region $(REGION) | docker login --username AWS --password-stdin "$$($(TF_BOOT) output -raw ecr_registry)"
	for svc in api worker; do \
	  docker buildx build --platform linux/amd64,linux/arm64 --provenance=false \
	    --tag "$$($(TF_BOOT) output -raw ecr_registry)/score-$$svc:$(TAG)" \
	    --metadata-file $(OUT)/image-$$svc.json --push $(SERVICES)/$$svc || exit 1; \
	  python3 -c "import json;print('score-$$svc', json.load(open('$(OUT)/image-$$svc.json'))['containerimage.digest'])"; \
	done

# FEED_KEY must be set in your shell. It goes into a Kubernetes Secret and nowhere else.
deploy:
	@test -n "$$FEED_KEY" || { echo "Set FEED_KEY first"; exit 1; }
	@test -f $(OUT)/image-api.json || { echo "Run make images first"; exit 1; }
	NS="$$($(TF_ENV) output -raw app_namespace)"; REL="$$($(TF_ENV) output -raw release_name)"; REG="$$($(TF_BOOT) output -raw ecr_registry)"; \
	digest() { python3 -c "import json;print(json.load(open('$(OUT)/image-$$1.json'))['containerimage.digest'])"; }; \
	printf 'image:\n  api:\n    repository: %s/score-api\n    digest: %s\n  worker:\n    repository: %s/score-worker\n    digest: %s\ndatabase:\n  mode: external\n  external:\n    host: %s\n    secretArn: %s\nnotify:\n  mode: sns\n  snsTopicArn: %s\ngateway:\n  className: eks-auto-alb\n' \
	  "$$REG" "$$(digest api)" "$$REG" "$$(digest worker)" \
	  "$$($(TF_ENV) output -raw database_host)" "$$($(TF_ENV) output -raw database_secret_arn)" "$$($(TF_ENV) output -raw finals_topic_arn)" \
	  > $(OUT)/values-$(ENV).yaml; \
	kubectl create namespace "$$NS" --dry-run=client -o yaml | kubectl apply -f - ; \
	kubectl -n "$$NS" create secret generic feed --from-literal=key="$$FEED_KEY" --dry-run=client -o yaml | kubectl apply -f - ; \
	helm upgrade --install "$$REL" $(CHART) -n "$$NS" -f $(OUT)/values-$(ENV).yaml --wait --timeout 10m

# Order matters: the load balancer belongs to the Gateway, not to Terraform.
# It has to be gone before Terraform can delete the network under it.
down:
	-$(MAKE) kubeconfig
	-helm uninstall "$$($(TF_ENV) output -raw release_name)" -n "$$($(TF_ENV) output -raw app_namespace)" --wait --timeout 10m
	-kubectl delete gateway --all --all-namespaces --wait --timeout=10m
	-kubectl delete -f $(SETUP)/ --ignore-not-found
	$(TF_ENV) destroy -input=false -auto-approve -var region=$(REGION)
	rm -f $(OUT)/$(ENV).kubeconfig $(OUT)/values-$(ENV).yaml

# Removes the state bucket, the image repositories and the budget. Only for
# leaving AWS completely; every environment must be down first.
destroy-bootstrap:
	-docker logout "$$($(TF_BOOT) output -raw ecr_registry)"
	$(TF_BOOT) apply -input=false -auto-approve -var region=$(REGION) -var allow_state_bucket_destroy=true
	$(TF_BOOT) destroy -input=false -auto-approve -var region=$(REGION) -var allow_state_bucket_destroy=true
