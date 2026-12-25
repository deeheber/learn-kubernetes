module "eks" {
  source  = "terraform-aws-modules/eks/aws"
  version = "~> 21.31"

  name               = local.name
  kubernetes_version = var.kubernetes_version

  endpoint_public_access = true

  # Whoever runs terraform apply becomes a cluster admin through an access entry.
  enable_cluster_creator_admin_permissions = true

  # EKS Auto Mode: AWS runs the nodes, storage driver, load balancing, and Pod Identity agent.
  compute_config = {
    enabled    = true
    node_pools = ["general-purpose", "system"]
  }

  # Kubernetes Secrets are already encrypted at rest with an AWS-owned key.
  # A key of your own adds a monthly charge and takes at least 7 days to delete,
  # so this course leaves it out.
  encryption_config = null

  cloudwatch_log_group_retention_in_days = 7

  vpc_id     = module.vpc.vpc_id
  subnet_ids = module.vpc.private_subnets
}
