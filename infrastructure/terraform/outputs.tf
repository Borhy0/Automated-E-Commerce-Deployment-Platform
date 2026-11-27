output "alb_dns_name" {
  description = "Public DNS name of the Application Load Balancer"
  value       = module.alb.alb_dns_name
}

output "rds_endpoint" {
  description = "PostgreSQL endpoint connection string"
  value       = module.rds.rds_endpoint
}

output "s3_bucket_name" {
  description = "S3 bucket for media assets"
  value       = module.s3.bucket_name
}

output "ec2_instance_public_ip" {
  description = "Public IP address of the compute instance"
  value       = module.ec2.instance_public_ip
}
