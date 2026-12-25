resource "aws_sns_topic" "finals" {
  name = "${local.name}-finals"
}

resource "aws_sns_topic_subscription" "email" {
  count = var.alert_email == null ? 0 : 1

  topic_arn = aws_sns_topic.finals.arn
  protocol  = "email"
  endpoint  = var.alert_email
}
