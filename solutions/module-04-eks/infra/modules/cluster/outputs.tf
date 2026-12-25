output "cluster_name" {
  description = "Name to pass to aws eks update-kubeconfig."
  value       = module.eks.cluster_name
}

output "app_namespace" {
  description = "Namespace the Pod Identity associations expect."
  value       = var.app_namespace
}

output "release_name" {
  description = "Helm release name the Pod Identity associations expect."
  value       = var.release_name
}

output "database_host" {
  description = "RDS endpoint for the chart's external-database values."
  value       = aws_db_instance.this.address
}

output "database_secret_arn" {
  description = "Secrets Manager secret holding the database password."
  value       = local.db_secret_arn
}

output "finals_topic_arn" {
  description = "SNS topic the worker publishes final scores to."
  value       = aws_sns_topic.finals.arn
}
