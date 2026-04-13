# Secrets Manager for DigiLead

# JWT Secret
resource "random_password" "jwt_secret" {
  length  = 64
  special = true
}

resource "aws_secretsmanager_secret" "jwt_secret" {
  name = "${var.project_name}-${var.environment}-jwt-secret"

  tags = {
    Name = "${var.project_name}-${var.environment}-jwt-secret"
  }
}

resource "aws_secretsmanager_secret_version" "jwt_secret" {
  secret_id     = aws_secretsmanager_secret.jwt_secret.id
  secret_string = random_password.jwt_secret.result
}

# PayFast Merchant ID (placeholder - update manually)
resource "aws_secretsmanager_secret" "payfast_merchant_id" {
  name = "${var.project_name}-${var.environment}-payfast-merchant-id"

  tags = {
    Name = "${var.project_name}-${var.environment}-payfast-merchant-id"
  }
}

resource "aws_secretsmanager_secret_version" "payfast_merchant_id" {
  secret_id     = aws_secretsmanager_secret.payfast_merchant_id.id
  secret_string = "REPLACE_WITH_REAL_MERCHANT_ID"
}

# PayFast Merchant Key (placeholder - update manually)
resource "aws_secretsmanager_secret" "payfast_merchant_key" {
  name = "${var.project_name}-${var.environment}-payfast-merchant-key"

  tags = {
    Name = "${var.project_name}-${var.environment}-payfast-merchant-key"
  }
}

resource "aws_secretsmanager_secret_version" "payfast_merchant_key" {
  secret_id     = aws_secretsmanager_secret.payfast_merchant_key.id
  secret_string = "REPLACE_WITH_REAL_MERCHANT_KEY"
}

# PayFast Passphrase (placeholder - update manually)
resource "aws_secretsmanager_secret" "payfast_passphrase" {
  name = "${var.project_name}-${var.environment}-payfast-passphrase"

  tags = {
    Name = "${var.project_name}-${var.environment}-payfast-passphrase"
  }
}

resource "aws_secretsmanager_secret_version" "payfast_passphrase" {
  secret_id     = aws_secretsmanager_secret.payfast_passphrase.id
  secret_string = "REPLACE_WITH_REAL_PASSPHRASE"
}

# SMS Factory API Key (placeholder - update manually)
resource "aws_secretsmanager_secret" "sms_factory_api_key" {
  name = "${var.project_name}-${var.environment}-sms-factory-api-key"

  tags = {
    Name = "${var.project_name}-${var.environment}-sms-factory-api-key"
  }
}

resource "aws_secretsmanager_secret_version" "sms_factory_api_key" {
  secret_id     = aws_secretsmanager_secret.sms_factory_api_key.id
  secret_string = "REPLACE_WITH_REAL_API_KEY"
}

# SMS Factory API Secret (placeholder - update manually)
resource "aws_secretsmanager_secret" "sms_factory_api_secret" {
  name = "${var.project_name}-${var.environment}-sms-factory-api-secret"

  tags = {
    Name = "${var.project_name}-${var.environment}-sms-factory-api-secret"
  }
}

resource "aws_secretsmanager_secret_version" "sms_factory_api_secret" {
  secret_id     = aws_secretsmanager_secret.sms_factory_api_secret.id
  secret_string = "REPLACE_WITH_REAL_API_SECRET"
}

# Email SMTP Password (placeholder - update manually)
resource "aws_secretsmanager_secret" "smtp_password" {
  name = "${var.project_name}-${var.environment}-smtp-password"

  tags = {
    Name = "${var.project_name}-${var.environment}-smtp-password"
  }
}

resource "aws_secretsmanager_secret_version" "smtp_password" {
  secret_id     = aws_secretsmanager_secret.smtp_password.id
  secret_string = "REPLACE_WITH_REAL_SMTP_PASSWORD"
}
