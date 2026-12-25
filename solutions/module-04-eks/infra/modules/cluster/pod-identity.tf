# EKS Pod Identity: a Kubernetes ServiceAccount is mapped to an IAM role, and
# Pods using that ServiceAccount get that role's credentials. Nothing else in
# the cluster does.

data "aws_iam_policy_document" "pod_identity_trust" {
  statement {
    actions = ["sts:AssumeRole", "sts:TagSession"]
    principals {
      type        = "Service"
      identifiers = ["pods.eks.amazonaws.com"]
    }
  }
}

locals {
  db_secret_arn = aws_db_instance.this.master_user_secret[0].secret_arn

  # What each workload may do in AWS. The api only reads the database password.
  # The worker also publishes to one topic.
  workloads = {
    api    = { read_db_secret = true, publish_finals = false }
    worker = { read_db_secret = true, publish_finals = true }
  }
}

data "aws_iam_policy_document" "workload" {
  for_each = local.workloads

  statement {
    sid       = "ReadDatabasePassword"
    actions   = ["secretsmanager:GetSecretValue"]
    resources = [local.db_secret_arn]
  }

  dynamic "statement" {
    for_each = each.value.publish_finals ? [1] : []
    content {
      sid       = "PublishFinals"
      actions   = ["sns:Publish"]
      resources = [aws_sns_topic.finals.arn]
    }
  }
}

resource "aws_iam_role" "workload" {
  for_each = local.workloads

  name               = "${local.name}-${each.key}"
  assume_role_policy = data.aws_iam_policy_document.pod_identity_trust.json
}

resource "aws_iam_role_policy" "workload" {
  for_each = local.workloads

  name   = "app"
  role   = aws_iam_role.workload[each.key].id
  policy = data.aws_iam_policy_document.workload[each.key].json
}

resource "aws_eks_pod_identity_association" "workload" {
  for_each = local.workloads

  cluster_name    = module.eks.cluster_name
  namespace       = var.app_namespace
  service_account = "${var.release_name}-${each.key}"
  role_arn        = aws_iam_role.workload[each.key].arn
}
