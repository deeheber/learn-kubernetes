variable "environment" {
  description = "Environment name, such as staging or prod. Used in every resource name."
  type        = string
}

variable "kubernetes_version" {
  description = "Kubernetes minor version for the cluster."
  type        = string
  default     = "1.37"
}

variable "vpc_cidr" {
  description = "Address range for this environment's VPC."
  type        = string
  default     = "10.0.0.0/16"
}

variable "app_namespace" {
  description = "Kubernetes namespace the score tracker runs in."
  type        = string
  default     = "scores"
}

variable "release_name" {
  description = "Helm release name. The chart names its ServiceAccounts <release>-api and <release>-worker."
  type        = string
  default     = "scores"
}

variable "alert_email" {
  description = "Email address for final-score alerts. Null creates the topic with no subscription."
  type        = string
  default     = null
}

variable "db_instance_class" {
  description = "RDS instance size."
  type        = string
  default     = "db.t4g.micro"
}
