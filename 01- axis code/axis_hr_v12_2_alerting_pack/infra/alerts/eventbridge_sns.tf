# SNS topic for alerts
resource "aws_sns_topic" "axis_alerts" {
  name = "axis-alerts"
}

# Email subscription (replace addresses)
resource "aws_sns_topic_subscription" "email_ops" {
  topic_arn = aws_sns_topic.axis_alerts.arn
  protocol  = "email"
  endpoint  = "noc@yourco.com"
}

# Slack via AWS Chatbot (replace workspace_id, channel_id)
resource "awscc_chatbot_slack_channel_configuration" "axis_slack" {
  configuration_name = "axis-alerts-slack"
  iam_role_arn       = var.chatbot_role_arn
  slack_workspace_id = var.slack_workspace_id
  slack_channel_id   = var.slack_channel_id
  logging_level      = "ERROR"
  sns_topic_arns     = [aws_sns_topic.axis_alerts.arn]
}

# ECS task state change -> SNS (ai-payroll only)
resource "aws_cloudwatch_event_rule" "ecs_task_failed" {
  name        = "axis-ai-payroll-task-failed"
  description = "Notify when ai-payroll task stops unexpectedly"
  event_pattern = jsonencode({
    "source": ["aws.ecs"],
    "detail-type": ["ECS Task State Change"],
    "detail": {
      "lastStatus": ["STOPPED"],
      "stoppedReason": [ { "prefix": "Essential container in task exited" } ],
      "group": [ { "prefix": "service:axis-ai-payroll-svc" } ]
    }
  })
}

resource "aws_cloudwatch_event_target" "ecs_task_failed_sns" {
  rule      = aws_cloudwatch_event_rule.ecs_task_failed.name
  target_id = "sns"
  arn       = aws_sns_topic.axis_alerts.arn
}

# EventBridge Scheduler failures -> SNS
resource "aws_cloudwatch_event_rule" "scheduler_failures" {
  name        = "axis-scheduler-failures"
  description = "Notify when EventBridge Scheduler job fails"
  event_pattern = jsonencode({
    "source": ["aws.scheduler"],
    "detail-type": ["Scheduler Task Failed"],
  })
}

resource "aws_cloudwatch_event_target" "scheduler_failures_sns" {
  rule      = aws_cloudwatch_event_rule.scheduler_failures.name
  target_id = "sns"
  arn       = aws_sns_topic.axis_alerts.arn
}
