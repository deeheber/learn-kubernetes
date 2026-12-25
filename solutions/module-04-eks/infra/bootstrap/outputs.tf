output "state_bucket" {
  description = "Put this in each environment's backend.hcl."
  value       = aws_s3_bucket.state.bucket
}

output "ecr_registry" {
  description = "Registry host for docker login."
  value       = split("/", values(aws_ecr_repository.service)[0].repository_url)[0]
}

output "ecr_repositories" {
  description = "Repository URLs to push images to."
  value       = { for name, repo in aws_ecr_repository.service : name => repo.repository_url }
}
