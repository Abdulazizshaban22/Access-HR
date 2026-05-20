# VPC
module "vpc" {
  source  = "terraform-aws-modules/vpc/aws"
  version = ">= 5.0"
  name = "${var.project}-vpc"
  cidr = var.vpc_cidr
  azs  = ["${var.aws_region}a","${var.aws_region}b"]
  public_subnets  = var.public_subnets
  private_subnets = var.private_subnets
  enable_nat_gateway = true
}

# ECS cluster
module "ecs" {
  source  = "terraform-aws-modules/ecs/aws"
  version = ">= 5.11"
  cluster_name = "${var.project}-cluster"
}

# Security groups
resource "aws_security_group" "alb" {
  name        = "${var.project}-alb-sg"
  description = "ALB ingress"
  vpc_id      = module.vpc.vpc_id

  ingress { from_port = 80  to_port = 80  protocol = "tcp" cidr_blocks = ["0.0.0.0/0"] }
  ingress { from_port = 443 to_port = 443 protocol = "tcp" cidr_blocks = ["0.0.0.0/0"] }
  egress  { from_port = 0   to_port = 0   protocol = "-1"  cidr_blocks = ["0.0.0.0/0"] }
}

resource "aws_security_group" "services" {
  name        = "${var.project}-svc-sg"
  description = "Fargate tasks"
  vpc_id      = module.vpc.vpc_id

  ingress { from_port = 8000 to_port = 9000 protocol = "tcp" security_groups = [aws_security_group.alb.id] }
  egress  { from_port = 0    to_port = 0    protocol = "-1"  cidr_blocks = ["0.0.0.0/0"] }
}

# ACM certificate (DNS validation)
module "acm" {
  source  = "terraform-aws-modules/acm/aws"
  version = ">= 5.0"
  domain_name               = "${var.subdomain}.${var.domain_name}"
  zone_id                   = var.zone_id
  subject_alternative_names = concat(["*.${var.subdomain}.${var.domain_name}"], var.acm_alternative_names)
  validation_method         = "DNS"
}

# ALB
module "alb" {
  source  = "terraform-aws-modules/alb/aws"
  version = ">= 9.8"
  name               = "${var.project}-alb"
  load_balancer_type = "application"
  vpc_id             = module.vpc.vpc_id
  subnets            = module.vpc.public_subnets
  security_groups    = [aws_security_group.alb.id]

  http_tcp_listeners = [{
    port               = 80
    protocol           = "HTTP"
    action_type        = "redirect"
    redirect = { port = 443, protocol = "HTTPS", status_code = "HTTP_301" }
  }]

  https_listeners = [{
    port               = 443
    protocol           = "HTTPS"
    certificate_arn    = module.acm.acm_certificate_arn
    action_type        = "forward"
    target_group_index = 0
  }]

  target_groups = [
    {
      name_prefix          = "cop-"
      backend_protocol     = "HTTP"
      backend_port         = 8003
      target_type          = "ip"
      deregistration_delay = 10
      health_check = {
        enabled             = true
        interval            = 15
        path                = "/health"
        healthy_threshold   = 2
        unhealthy_threshold = 3
        timeout             = 5
        matcher             = "200"
      }
    },
    {
      name_prefix          = "mkp-"
      backend_protocol     = "HTTP"
      backend_port         = 8004
      target_type          = "ip"
      deregistration_delay = 10
      health_check = {
        enabled             = true
        interval            = 15
        path                = "/health"
        healthy_threshold   = 2
        unhealthy_threshold = 3
        timeout             = 5
        matcher             = "200"
      }
    }
  ]

  https_listener_rules = [
    {
      https_listener_index = 0
      priority             = 10
      actions              = [{ type = "forward", target_group_index = 0 }]
      conditions           = [{ path_pattern = { values = ["/copilot*", "/speech/*"] } }]
    },
    {
      https_listener_index = 0
      priority             = 20
      actions              = [{ type = "forward", target_group_index = 1 }]
      conditions           = [{ path_pattern = { values = ["/marketplace*", "/api/marketplace*"] } }]
    }
  ]
}

# Route53 Alias A record -> ALB
module "route53" {
  source  = "terraform-aws-modules/route53/aws"
  version = ">= 3.0"
  zone_id = var.zone_id
  records = {
    (var.subdomain) = {
      type    = "A"
      alias   = {
        name                   = module.alb.lb_dns_name
        zone_id                = module.alb.lb_zone_id
        evaluate_target_health = true
      }
      ttl     = null
      records = null
    }
  }
}

# Secrets
module "secrets" {
  source  = "terraform-aws-modules/secrets-manager/aws"
  version = ">= 2.0"
  create_random_password = false

  secrets = {
    openai_api_key = {
      description             = "OpenAI API Key"
      recovery_window_in_days = 0
    }
    bupa_api_key = { description = "Bupa Partner Key", recovery_window_in_days = 0 }
    tawuniya_api_key = { description = "Tawuniya Partner Key", recovery_window_in_days = 0 }
  }
}

# IAM roles for tasks
data "aws_iam_policy_document" "task_assume" {
  statement {
    actions = ["sts:AssumeRole"]
    principals { type = "Service" identifiers = ["ecs-tasks.amazonaws.com"] }
  }
}

resource "aws_iam_role" "task_execution" {
  name               = "${var.project}-task-exec"
  assume_role_policy = data.aws_iam_policy_document.task_assume.json
}

resource "aws_iam_role_policy_attachment" "exec_policy" {
  role       = aws_iam_role.task_execution.name
  policy_arn = "arn:aws:iam::aws:policy/service-role/AmazonECSTaskExecutionRolePolicy"
}

# Task definitions
resource "aws_ecs_task_definition" "copilot" {
  family                   = "${var.project}-copilot"
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  cpu                      = "512"
  memory                   = "1024"
  execution_role_arn       = aws_iam_role.task_execution.arn
  container_definitions = jsonencode([{
    name      = "copilot"
    image     = var.image_copilot
    essential = true
    portMappings = [{ containerPort = 8003, protocol = "tcp" }]
    environment = [
      { name = "ORCH_MODEL", value = var.openai_model },
      { name = "STT_MODEL",  value = var.stt_model }
    ]
    secrets = [
      { name = "OPENAI_API_KEY", valueFrom = module.secrets.secret_arns["openai_api_key"] }
    ]
    logConfiguration = {
      logDriver = "awslogs"
      options = {
        awslogs-region        = var.aws_region
        awslogs-group         = "/ecs/${var.project}-copilot"
        awslogs-stream-prefix = "ecs"
      }
    }
    healthCheck = {
      command     = ["CMD-SHELL","curl -f http://localhost:8003/health || exit 1"]
      interval    = 30
      timeout     = 5
      retries     = 3
      startPeriod = 10
    }
  }])
  runtime_platform {
    operating_system_family = "LINUX"
    cpu_architecture        = "X86_64"
  }
}

resource "aws_ecs_task_definition" "market" {
  family                   = "${var.project}-marketplace"
  network_mode             = "awsvpc"
  requires_compatibilities = ["FARGATE"]
  cpu                      = "512"
  memory                   = "1024"
  execution_role_arn       = aws_iam_role.task_execution.arn
  container_definitions = jsonencode([{
    name      = "market"
    image     = var.image_market
    essential = true
    portMappings = [{ containerPort = 8004, protocol = "tcp" }]
    environment = []
    secrets = [
      { name = "BUPA_API_KEY",     valueFrom = module.secrets.secret_arns["bupa_api_key"] },
      { name = "TAWUNIYA_API_KEY", valueFrom = module.secrets.secret_arns["tawuniya_api_key"] }
    ]
    logConfiguration = {
      logDriver = "awslogs"
      options = {
        awslogs-region        = var.aws_region
        awslogs-group         = "/ecs/${var.project}-market"
        awslogs-stream-prefix = "ecs"
      }
    }
    healthCheck = {
      command     = ["CMD-SHELL","curl -f http://localhost:8004/health || exit 1"]
      interval    = 30
      timeout     = 5
      retries     = 3
      startPeriod = 10
    }
  }])
  runtime_platform {
    operating_system_family = "LINUX"
    cpu_architecture        = "X86_64"
  }
}

# Services
module "copilot_service" {
  source  = "terraform-aws-modules/ecs/aws//modules/service"
  version = ">= 5.11"

  name        = "${var.project}-copilot"
  cluster_arn = module.ecs.cluster_arn

  cpu    = 512
  memory = 1024

  desired_count                      = var.desired_count
  enable_execute_command             = true
  launch_type                        = "FARGATE"
  force_new_deployment               = true
  subnet_ids                         = module.vpc.private_subnets
  security_group_ids                 = [aws_security_group.services.id]
  create_security_group              = false
  assign_public_ip                   = false

  load_balancer = {
    service = {
      target_group_arn = module.alb.target_group_arns[0]
      container_name   = "copilot"
      container_port   = 8003
    }
  }

  task_definition_arn = aws_ecs_task_definition.copilot.arn
}

module "market_service" {
  source  = "terraform-aws-modules/ecs/aws//modules/service"
  version = ">= 5.11"

  name        = "${var.project}-market"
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
      target_group_arn = module.alb.target_group_arns[1]
      container_name   = "market"
      container_port   = 8004
    }
  }

  task_definition_arn = aws_ecs_task_definition.market.arn
}

# Outputs
output "alb_dns_name" { value = module.alb.lb_dns_name }
output "https_url"    { value = "https://${var.subdomain}.${var.domain_name}" }
output "openai_secret_arn" { value = module.secrets.secret_arns["openai_api_key"] }
