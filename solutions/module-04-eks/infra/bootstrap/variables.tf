variable "region" {
  description = "AWS Region for everything in this course."
  type        = string
  default     = "us-west-2"
}

variable "alert_email" {
  description = "Where the budget alert goes. Leave null to skip the budget."
  type        = string
  default     = null
}

variable "monthly_budget_usd" {
  description = "Monthly spend that triggers the budget alert."
  type        = number
  default     = 100
}

variable "allow_state_bucket_destroy" {
  description = "Set true only when you want terraform destroy to delete the state bucket and every version in it."
  type        = bool
  default     = false
}
