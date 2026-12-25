# Add this file to infra/modules/cluster/. It gives one GitHub Actions
# environment a role it can assume with a short-lived token, and gives that
# role edit rights in the app namespace only. No access key is stored anywhere.

variable "github_subject_prefix" {
  description = "The repository part of the token's sub claim, such as repo:octo-org@123456/octo-repo@456789. Null creates no deploy role."
  type        = string
  default     = null
}

locals {
  github_deploy = var.github_subject_prefix == null ? toset([]) : toset(["deploy"])

  # The Kubernetes group that rbac/deployers-gateway.yaml binds its Role to.
  deployers_group = "${var.release_name}-deployers"
}

data "aws_iam_openid_connect_provider" "github" {
  for_each = local.github_deploy

  url = "https://token.actions.githubusercontent.com"
}

data "aws_ecr_repository" "service" {
  for_each = var.github_subject_prefix == null ? toset([]) : toset(["score-api", "score-worker"])

  name = each.key
}

# Who may assume the role: tokens GitHub issued to jobs in this repository
# that run in the GitHub environment named after this environment.
data "aws_iam_policy_document" "github_trust" {
  for_each = local.github_deploy

  statement {
    actions = ["sts:AssumeRoleWithWebIdentity"]

    principals {
      type        = "Federated"
      identifiers = [data.aws_iam_openid_connect_provider.github[each.key].arn]
    }

    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:aud"
      values   = ["sts.amazonaws.com"]
    }

    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:sub"
      values   = ["${var.github_subject_prefix}:environment:${var.environment}"]
    }
  }
}

# What the role may do in AWS: push the two images, check whether a tag is
# already there, and look up the cluster endpoint. Everything it does inside
# the cluster is granted further down.
data "aws_iam_policy_document" "github_deploy" {
  for_each = local.github_deploy

  statement {
    sid       = "EcrLogin"
    actions   = ["ecr:GetAuthorizationToken"]
    resources = ["*"]
  }

  statement {
    sid = "PushImages"
    actions = [
      "ecr:BatchCheckLayerAvailability",
      "ecr:BatchGetImage",
      "ecr:CompleteLayerUpload",
      "ecr:DescribeImages",
      "ecr:InitiateLayerUpload",
      "ecr:PutImage",
      "ecr:UploadLayerPart",
    ]
    resources = [for repo in data.aws_ecr_repository.service : repo.arn]
  }

  statement {
    sid       = "FindCluster"
    actions   = ["eks:DescribeCluster"]
    resources = [module.eks.cluster_arn]
  }
}

resource "aws_iam_role" "github_deploy" {
  for_each = local.github_deploy

  name               = "${local.name}-github-deploy"
  assume_role_policy = data.aws_iam_policy_document.github_trust[each.key].json
}

resource "aws_iam_role_policy" "github_deploy" {
  for_each = local.github_deploy

  name   = "deploy"
  role   = aws_iam_role.github_deploy[each.key].id
  policy = data.aws_iam_policy_document.github_deploy[each.key].json
}

# The access entry is what lets an IAM role authenticate to the cluster at all.
resource "aws_eks_access_entry" "github_deploy" {
  for_each = local.github_deploy

  cluster_name      = module.eks.cluster_name
  principal_arn     = aws_iam_role.github_deploy[each.key].arn
  kubernetes_groups = [local.deployers_group]
}

# The managed edit policy, limited to one namespace. It has no Gateway API
# rules, which is why the role is also in a Kubernetes group.
resource "aws_eks_access_policy_association" "github_deploy" {
  for_each = local.github_deploy

  cluster_name  = module.eks.cluster_name
  principal_arn = aws_eks_access_entry.github_deploy[each.key].principal_arn
  policy_arn    = "arn:aws:eks::aws:cluster-access-policy/AmazonEKSEditPolicy"

  access_scope {
    type       = "namespace"
    namespaces = [var.app_namespace]
  }
}

output "github_deploy_role_arn" {
  description = "Role the GitHub Actions deploy job assumes. Null when no subject prefix is set."
  value       = one([for role in aws_iam_role.github_deploy : role.arn])
}
