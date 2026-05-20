# Terraform snippet (illustrative)
variable "cluster_arn" {}
variable "subnets" { type = list(string) }
variable "sg_ids"  { type = list(string) }

resource "aws_ecs_task_definition" "ai_payroll" {
  family                   = "axis-ai-payroll"
  requires_compatibilities = ["FARGATE"]
  network_mode             = "awsvpc"
  cpu                      = 512
  memory                   = 1024
  execution_role_arn       = var.execution_role_arn
  task_role_arn            = var.task_role_arn
  container_definitions    = file("${path.module}/ai_payroll_taskdef.json")
}

resource "aws_ecs_service" "ai_payroll" {
  name            = "axis-ai-payroll-svc"
  cluster         = var.cluster_arn
  task_definition = aws_ecs_task_definition.ai_payroll.arn
  desired_count   = 1
  launch_type     = "FARGATE"
  network_configuration {
    subnets         = var.subnets
    security_groups = var.sg_ids
    assign_public_ip = false
  }
}
