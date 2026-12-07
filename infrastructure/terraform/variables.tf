variable "aws_region" {
  description = "Target AWS deployment region"
  type        = string
  default     = "eu-north-1"
}

variable "environment" {
  description = "Environment identifier (staging, prod)"
  type        = string
  default     = "production"
}

variable "vpc_cidr" {
  description = "Base CIDR block for the AWS VPC"
  type        = string
  default     = "10.0.0.0/16"
}

variable "availability_zones" {
  description = "Availability zones for high availability"
  type        = list(string)
  default     = ["eu-north-1a", "eu-north-1b"]
}

variable "db_name" {
  description = "Database name for RDS PostgreSQL"
  type        = string
  default     = "ecommerce_db"
}

variable "db_username" {
  description = "Master username for RDS PostgreSQL"
  type        = string
  default     = "dbadmin"
}

variable "db_password" {
  description = "Master password for RDS PostgreSQL (never commit plaintext)"
  type        = string
  sensitive   = true
}

variable "instance_type" {
  description = "EC2 instance sizing for compute cluster"
  type        = string
  default     = "t3.medium"
}

variable "key_name" {
  description = "SSH keypair name for EC2 access"
  type        = string
  default     = ""
}

variable "ssh_allowed_cidr" {
  description = "Your public IP address in CIDR notation"
  type        = string
}