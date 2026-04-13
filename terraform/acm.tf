# ACM Certificates for DigiLead

# Backend Certificate
resource "aws_acm_certificate" "backend" {
  domain_name       = "api.${var.domain_name}"
  validation_method = "DNS"

  lifecycle {
    create_before_destroy = true
  }

  tags = {
    Name = "${var.project_name}-${var.environment}-backend-cert"
  }
}

# Frontend Certificate
resource "aws_acm_certificate" "frontend" {
  domain_name       = var.domain_name
  validation_method = "DNS"

  subject_alternative_names = [
    "www.${var.domain_name}"
  ]

  lifecycle {
    create_before_destroy = true
  }

  tags = {
    Name = "${var.project_name}-${var.environment}-frontend-cert"
  }
}

# Note: DNS validation records need to be created manually in your DNS provider
# or use Route53 for automatic validation
