# === PATCH: Add Qiwa bridge target group & listener rule ===
# 1) Add a third target group to module "alb" for port 8005 (Qiwa).
# 2) Add HTTPS listener rule priority 30 to forward "/qiwa*" to TG index 2.

# Example (append to your existing module "alb" maps):

# target_groups += [{
#   name_prefix          = "qw-"
#   backend_protocol     = "HTTP"
#   backend_port         = 8005
#   target_type          = "ip"
#   deregistration_delay = 10
#   health_check = {
#     enabled             = true
#     interval            = 15
#     path                = "/health"
#     healthy_threshold   = 2
#     unhealthy_threshold = 3
#     timeout             = 5
#     matcher             = "200"
#   }
# }]

# https_listener_rules += [{
#   https_listener_index = 0
#   priority             = 30
#   actions              = [{ type = "forward", target_group_index = 2 }]
#   conditions           = [{ path_pattern = { values = ["/qiwa*", "/qiwa/*"] } }]
# }]

resource "aws_ecs_task_definition" "qiwa" {
  family                   = "${var.project}-qiwa-bridge"
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  cpu                      = "512"
  memory                   = "1024"
  execution_role_arn       = aws_iam_role.task_execution.arn

  container_definitions = jsonencode([{
    name      = "qiwa-bridge-api",
    image     = var.image_qiwa,
    essential = true,
    portMappings = [{ containerPort = 8005, protocol = "tcp" }],
    environment = [
      { name = "APP_NAME",     value = "qiwa-bridge-api" },
      { name = "DATABASE_URL", value = "postgresql+psycopg://USER:PASS@DBHOST:5432/axis" }
    ],
    logConfiguration = {
      logDriver = "awslogs",
      options = {
        awslogs-region        = var.aws_region,
        awslogs-group         = "/ecs/${var.project}-qiwa",
        awslogs-stream-prefix = "ecs"
      }
    },
    healthCheck = {
      command     = ["CMD-SHELL","curl -f http://localhost:8005/health || exit 1"],
      interval    = 30,
      timeout     = 5,
      retries     = 3,
      startPeriod = 10
    }
  }])

  runtime_platform {
    operating_system_family = "LINUX"
    cpu_architecture        = "X86_64"
  }
}

module "qiwa_service" {
  source  = "terraform-aws-modules/ecs/aws//modules/service"
  version = ">= 5.11"

  name        = "${var.project}-qiwa"
  cluster_arn = module.ecs.cluster_arn

  cpu    = 512
  memory = 1024

  desired_count          = var.desired_count
  enable_execute_command = true
  launch_type            = "FARGATE"
  force_new_deployment   = true
  subnet_ids             = module.vpc.private_subnets
  security_group_ids     = [aws_security_group.services.id]
  create_security_group  = false
  assign_public_ip       = false

  load_balancer = {
    service = {
      target_group_arn = module.alb.target_group_arns[2]
      container_name   = "qiwa-bridge-api"
      container_port   = 8005
    }
  }

  task_definition_arn = aws_ecs_task_definition.qiwa.arn
}
