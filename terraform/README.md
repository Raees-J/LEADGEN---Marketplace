# DigiLead AWS Infrastructure (Terraform)

**IMPORTANT:** This infrastructure is for portfolio showcase purposes. It is NOT currently deployed to avoid AWS costs ($400-664/month). All configurations are production-ready and can be deployed when needed.

## Overview

This Terraform configuration provisions a complete, production-ready AWS infrastructure for DigiLead including:

- **Networking:** VPC with public/private subnets across 2 AZs
- **Compute:** ECS Fargate for containerized applications
- **Database:** RDS PostgreSQL with automated backups
- **Cache:** ElastiCache Redis for session management
- **Load Balancing:** Application Load Balancers with SSL/TLS
- **Container Registry:** ECR for Docker images
- **Secrets Management:** AWS Secrets Manager
- **Monitoring:** CloudWatch dashboards and alarms
- **Auto Scaling:** CPU and memory-based scaling policies
- **Security:** Security groups, encryption, VPC flow logs

## Architecture

```
Internet
    |
    v
[Application Load Balancer]
    |
    +-- Frontend (ECS Fargate)
    +-- Backend (ECS Fargate)
            |
            +-- RDS PostgreSQL
            +-- ElastiCache Redis
```

## Cost Estimate

### Monthly Costs (Production)
- **ECS Fargate:** $50-100/month (2-4 tasks)
- **RDS PostgreSQL:** $15-30/month (db.t3.micro)
- **ElastiCache Redis:** $15-20/month (cache.t3.micro)
- **ALB:** $20-30/month (2 load balancers)
- **NAT Gateway:** $32-64/month (2 AZs)
- **Data Transfer:** $10-20/month
- **CloudWatch:** $5-10/month
- **Secrets Manager:** $1-2/month
- **ECR:** $1-5/month

**Total:** $149-281/month (minimal traffic)
**At Scale:** $400-664/month (with auto-scaling)

## Prerequisites

1. **AWS Account** with appropriate permissions
2. **Terraform** >= 1.0 installed
3. **AWS CLI** configured with credentials
4. **Domain name** (update `domain_name` variable)

## Quick Start

### 1. Initialize Terraform

```bash
cd terraform
terraform init
```

### 2. Review Configuration

```bash
# Check what will be created
terraform plan
```

### 3. Deploy Infrastructure

```bash
# Deploy to AWS
terraform apply

# Confirm with 'yes' when prompted
```

### 4. Get Outputs

```bash
# View important outputs
terraform output

# Get specific output
terraform output backend_alb_dns
```

## Configuration

### Variables

Edit `terraform.tfvars` or pass variables:

```hcl
aws_region      = "us-east-1"
environment     = "prod"
project_name    = "digilead"
domain_name     = "digilead.co.za"

# Scaling
min_capacity    = 2
max_capacity    = 10
desired_count   = 2

# Database
db_instance_class = "db.t3.micro"
db_allocated_storage = 20

# Redis
redis_node_type = "cache.t3.micro"
```

### Environments

Create separate workspaces for different environments:

```bash
# Development
terraform workspace new dev
terraform apply -var="environment=dev"

# Staging
terraform workspace new staging
terraform apply -var="environment=staging"

# Production
terraform workspace new prod
terraform apply -var="environment=prod"
```

## Post-Deployment Steps

### 1. Update DNS Records

Point your domain to the load balancers:

```
api.digilead.co.za  -> [Backend ALB DNS]
digilead.co.za      -> [Frontend ALB DNS]
www.digilead.co.za  -> [Frontend ALB DNS]
```

### 2. Validate SSL Certificates

ACM certificates require DNS validation. Add the CNAME records provided by ACM to your DNS.

### 3. Update Secrets

Replace placeholder secrets in AWS Secrets Manager:

```bash
# Update PayFast credentials
aws secretsmanager update-secret \
  --secret-id digilead-prod-payfast-merchant-id \
  --secret-string "your-real-merchant-id"

# Update SMS Factory credentials
aws secretsmanager update-secret \
  --secret-id digilead-prod-sms-factory-api-key \
  --secret-string "your-real-api-key"
```

### 4. Build and Push Docker Images

```bash
# Login to ECR
aws ecr get-login-password --region us-east-1 | \
  docker login --username AWS --password-stdin [ECR_URL]

# Build and push backend
cd backend
docker build -t digilead-backend:latest .
docker tag digilead-backend:latest [ECR_BACKEND_URL]:latest
docker push [ECR_BACKEND_URL]:latest

# Build and push frontend
cd frontend
docker build -t digilead-frontend:latest .
docker tag digilead-frontend:latest [ECR_FRONTEND_URL]:latest
docker push [ECR_FRONTEND_URL]:latest
```

### 5. Run Database Migrations

```bash
# Connect to ECS task
aws ecs execute-command \
  --cluster digilead-prod-cluster \
  --task [TASK_ID] \
  --container backend \
  --interactive \
  --command "/bin/sh"

# Inside container
npx prisma migrate deploy
npx prisma db seed
```

## Monitoring

### CloudWatch Dashboard

Access the dashboard:
```
https://console.aws.amazon.com/cloudwatch/home?region=us-east-1#dashboards:name=digilead-prod-dashboard
```

### Alarms

Alarms are configured for:
- High CPU/Memory usage
- High error rates
- Slow response times
- Database issues
- Redis issues

Alerts are sent to SNS topic (configure email subscription).

## Auto Scaling

Auto scaling is configured based on:
- **CPU Utilization:** Target 70%
- **Memory Utilization:** Target 80%
- **Request Count:** Target 1000 req/target

Scaling policies:
- **Scale Up:** Fast (30s cooldown)
- **Scale Down:** Slow (300s cooldown)
- **Min Capacity:** 2 tasks
- **Max Capacity:** 10 tasks

## Security

### Network Security
- Private subnets for application and database
- Public subnets only for load balancers
- NAT Gateways for outbound traffic
- Security groups with least privilege

### Data Security
- Encryption at rest (RDS, EBS)
- Encryption in transit (TLS/SSL)
- Secrets in AWS Secrets Manager
- VPC Flow Logs enabled

### Access Control
- IAM roles with minimal permissions
- No hardcoded credentials
- MFA recommended for AWS console

## Backup & Recovery

### Database Backups
- **Automated Backups:** Daily at 3:00 AM
- **Retention:** 7 days
- **Point-in-Time Recovery:** Enabled

### Disaster Recovery
- **Multi-AZ:** Enabled for production
- **Snapshots:** Automated daily
- **RTO:** < 1 hour
- **RPO:** < 15 minutes

## Maintenance

### Updates
```bash
# Update infrastructure
terraform plan
terraform apply

# Update ECS services (rolling update)
aws ecs update-service \
  --cluster digilead-prod-cluster \
  --service digilead-prod-backend \
  --force-new-deployment
```

### Maintenance Window
- **Database:** Sunday 4:00-5:00 AM UTC
- **Redis:** Sunday 5:00-7:00 AM UTC

## Cleanup

To destroy all resources:

```bash
# WARNING: This will delete everything!
terraform destroy

# Confirm with 'yes' when prompted
```

## Troubleshooting

### ECS Tasks Not Starting
```bash
# Check task logs
aws logs tail /ecs/digilead-prod-backend --follow

# Check task definition
aws ecs describe-task-definition --task-definition digilead-prod-backend
```

### Database Connection Issues
```bash
# Check security groups
aws ec2 describe-security-groups --group-ids [SG_ID]

# Test connection from ECS task
aws ecs execute-command --cluster digilead-prod-cluster --task [TASK_ID] \
  --container backend --interactive --command "/bin/sh"
```

### High Costs
```bash
# Check cost breakdown
aws ce get-cost-and-usage \
  --time-period Start=2024-01-01,End=2024-01-31 \
  --granularity MONTHLY \
  --metrics BlendedCost \
  --group-by Type=SERVICE
```

## Best Practices

1. **Use Workspaces:** Separate dev/staging/prod
2. **Remote State:** Store state in S3 with locking
3. **Tagging:** Consistent tags for cost tracking
4. **Monitoring:** Set up CloudWatch alarms
5. **Backups:** Regular database backups
6. **Security:** Regular security audits
7. **Documentation:** Keep this README updated

## Resources

- [Terraform AWS Provider](https://registry.terraform.io/providers/hashicorp/aws/latest/docs)
- [AWS ECS Best Practices](https://docs.aws.amazon.com/AmazonECS/latest/bestpracticesguide/)
- [AWS Well-Architected Framework](https://aws.amazon.com/architecture/well-architected/)

## Support

For issues or questions:
1. Check AWS CloudWatch logs
2. Review Terraform plan output
3. Consult AWS documentation
4. Contact DevOps team

---

**Note:** This infrastructure is production-ready but not currently deployed. Deploy when you have customers and revenue to justify the costs.
