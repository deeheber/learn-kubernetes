terraform {
  required_version = ">= 1.11"

  # Bucket and region come from backend.hcl, which is gitignored:
  #   terraform init -backend-config=backend.hcl
  backend "s3" {
    key          = "staging/terraform.tfstate"
    use_lockfile = true
  }

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 6.0"
    }
  }
}

provider "aws" {
  region = var.region

  default_tags {
    tags = {
      Project     = "learn-kubernetes"
      Environment = "staging"
      ManagedBy   = "terraform"
    }
  }
}

variable "region" {
  description = "AWS Region for this environment."
  type        = string
  default     = "us-west-2"
}

variable "alert_email" {
  description = "Email for final-score alerts. Null means no subscription."
  type        = string
  default     = null
}

module "cluster" {
  source = "../../modules/cluster"

  environment = "staging"
  vpc_cidr    = "10.10.0.0/16"
  alert_email = var.alert_email
}

output "cluster_name" {
  value = module.cluster.cluster_name
}

output "app_namespace" {
  value = module.cluster.app_namespace
}

output "release_name" {
  value = module.cluster.release_name
}

output "database_host" {
  value = module.cluster.database_host
}

output "database_secret_arn" {
  value = module.cluster.database_secret_arn
}

output "finals_topic_arn" {
  value = module.cluster.finals_topic_arn
}
