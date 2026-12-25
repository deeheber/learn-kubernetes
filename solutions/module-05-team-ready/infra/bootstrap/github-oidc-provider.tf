# Add this file to infra/bootstrap/. An AWS account can hold only one identity
# provider per URL, so it lives with the other account-level pieces. If your
# account already has one for GitHub, leave this file out.

resource "aws_iam_openid_connect_provider" "github" {
  url            = "https://token.actions.githubusercontent.com"
  client_id_list = ["sts.amazonaws.com"]
}
