# Add this file to infra/envs/staging/, and pass the variable to the module in
# main.tf:
#   github_subject_prefix = var.github_subject_prefix

variable "github_subject_prefix" {
  description = "The repository part of the GitHub token's sub claim. Set it in terraform.tfvars, which is gitignored."
  type        = string
  default     = null
}

output "github_deploy_role_arn" {
  value = module.cluster.github_deploy_role_arn
}
