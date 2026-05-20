# EventBridge Scheduler -> ECS (monthly) — illustrative
variable "cluster_arn" {}
variable "subnets" { type = list(string) }
variable "sg_ids"  { type = list(string) }
variable "task_definition_arn" {}
variable "scheduler_role_arn" {}
variable "schedule_expression" { default = "cron(10 2 1 * ? *)" } # 02:10 UTC day 1 monthly

resource "aws_scheduler_schedule" "ai_payroll_monthly_ingest" {
  name       = "axis-ai-payroll-monthly-ingest"
  schedule_expression = var.schedule_expression
  flexible_time_window { mode = "OFF" }
  target {
    arn      = var.cluster_arn
    role_arn = var.scheduler_role_arn
    ecs_parameters {
      task_definition_arn = var.task_definition_arn
      task_count          = 1
      launch_type         = "FARGATE"
      network_configuration {
        subnets         = var.subnets
        security_groups = var.sg_ids
        assign_public_ip = false
      }
    }
  }
}
