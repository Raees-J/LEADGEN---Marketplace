# Outputs for DigiLead Infrastructure

output "vpc_id" {
  description = "VPC ID"
  value       = aws_vpc.main.id
}

output "public_subnet_ids" {
  description = "Public subnet IDs"
  value       = aws_subnet.public[*].id
}

output "private_subnet_ids" {
  description = "Private subnet IDs"
  value       = aws_subnet.private[*].id
}

output "ecs_cluster_name" {
  description = "ECS cluster name"
  value       = aws_ecs_cluster.main.name
}

output "backend_alb_dns" {
  description = "Backend ALB DNS name"
  value       = aws_lb.backend.dns_name
}

output "frontend_alb_dns" {
  description = "Frontend ALB DNS name"
  value       = aws_lb.frontend.dns_name
}

output "backend_ecr_repository_url" {
  description = "Backend ECR repository URL"
  value       = aws_ecr_repository.backend.repository_url
}

output "frontend_ecr_repository_url" {
  description = "Frontend ECR repository URL"
  value       = aws_ecr_repository.frontend.repository_url
}

output "database_endpoint" {
  description = "RDS database endpoint"
  value       = aws_db_instance.main.endpoint
  sensitive   = true
}

output "database_name" {
  description = "Database name"
  value       = aws_db_instance.main.db_name
}

output "redis_endpoint" {
  description = "Redis endpoint"
  value       = aws_elasticache_cluster.main.cache_nodes[0].address
  sensitive   = true
}

output "redis_port" {
  description = "Redis port"
  value       = aws_elasticache_cluster.main.cache_nodes[0].port
}

output "secrets_manager_arns" {
  description = "Secrets Manager ARNs"
  value = {
    database_url         = aws_secretsmanager_secret.database_url.arn
    jwt_secret           = aws_secretsmanager_secret.jwt_secret.arn
    redis_url            = aws_secretsmanager_secret.redis_url.arn
    payfast_merchant_id  = aws_secretsmanager_secret.payfast_merchant_id.arn
    payfast_merchant_key = aws_secretsmanager_secret.payfast_merchant_key.arn
    sms_factory_api_key  = aws_secretsmanager_secret.sms_factory_api_key.arn
  }
  sensitive = true
}

output "cloudwatch_log_groups" {
  description = "CloudWatch log group names"
  value = {
    backend  = aws_cloudwatch_log_group.backend.name
    frontend = aws_cloudwatch_log_group.frontend.name
  }
}

output "sns_topic_arn" {
  description = "SNS topic ARN for alerts"
  value       = var.enable_monitoring ? aws_sns_topic.alerts[0].arn : null
}

output "backend_service_name" {
  description = "Backend ECS service name"
  value       = aws_ecs_service.backend.name
}

output "frontend_service_name" {
  description = "Frontend ECS service name"
  value       = aws_ecs_service.frontend.name
}

output "deployment_instructions" {
  description = "Next steps for deployment"
  value = <<-EOT
    
    Deployment Instructions:
    
    1. Update DNS records:
       - api.${var.domain_name} -> ${aws_lb.backend.dns_name}
       - ${var.domain_name} -> ${aws_lb.frontend.dns_name}
    
    2. Validate ACM certificates (check email or DNS)
    
    3. Update secrets in AWS Secrets Manager:
       - PayFast credentials
       - SMS Factory credentials
       - SMTP password
    
    4. Build and push Docker images:
       aws ecr get-login-password --region ${var.aws_region} | docker login --username AWS --password-stdin ${aws_ecr_repository.backend.repository_url}
       docker build -t ${aws_ecr_repository.backend.repository_url}:latest ./backend
       docker push ${aws_ecr_repository.backend.repository_url}:latest
       
       docker build -t ${aws_ecr_repository.frontend.repository_url}:latest ./frontend
       docker push ${aws_ecr_repository.frontend.repository_url}:latest
    
    5. Run database migrations:
       - Connect to ECS task
       - Run: npx prisma migrate deploy
    
    6. Monitor deployment:
       - CloudWatch Dashboard: https://console.aws.amazon.com/cloudwatch/home?region=${var.aws_region}#dashboards:name=${var.project_name}-${var.environment}-dashboard
       - ECS Services: https://console.aws.amazon.com/ecs/home?region=${var.aws_region}#/clusters/${aws_ecs_cluster.main.name}/services
    
  EOT
}
