# AWS Cloud Deployment Guide

This guide provides instructions on deploying the AI Smart Traffic Management System to AWS using an enterprise-grade architecture.

## Architecture Overview
- **Compute:** Amazon EC2 instances within an Auto Scaling Group, running Docker Compose or ECS (Elastic Container Service).
- **Database:** Amazon RDS for MySQL 8.0 (Multi-AZ for high availability).
- **Storage:** Amazon S3 for storing generated PDF/Excel reports and raw AI camera footage.
- **Networking:** Application Load Balancer (ALB) to route traffic to the backend and frontend. CloudFront for CDN caching of frontend assets.
- **Monitoring & Logging:** CloudWatch integrated via Docker logging driver and Winston logger.
- **Notifications:** Amazon SNS for emergency broadcast alerts (SMS/Email).
- **Serverless:** AWS Lambda for scheduled database cleanup or report generation tasks.

## Deployment Steps

### 1. Provision RDS Database
1. Go to RDS Console -> Create Database.
2. Select **MySQL**. Choose Production template for Multi-AZ.
3. Configure VPC, Subnets, and Security Groups (allow port 3306 only from EC2 instances).
4. Update your `docker-compose.yml` environment variables to point to the RDS endpoint instead of the local `mysql-db` container.

### 2. Configure AWS IAM and S3
1. Create an S3 Bucket: `smart-traffic-reports-bucket`.
2. Create an IAM Role with `AmazonS3FullAccess` and `CloudWatchLogsFullAccess`.
3. Attach this IAM Role to your EC2 instances.

### 3. Deploy Application to EC2 (Using Docker Compose)
1. Launch an EC2 Instance (e.g., t3.medium) using Amazon Linux 2 or Ubuntu 22.04.
2. SSH into the instance and install Docker and Docker Compose.
3. Clone the repository and navigate to `AI-Smart-Traffic`.
4. Run the stack:
   ```bash
   docker-compose -f docker-compose.prod.yml up -d --build
   ```
*(Note: Exclude `mysql-db` from production compose if using RDS).*

### 4. Setup Application Load Balancer (ALB)
1. Go to EC2 -> Load Balancers -> Create ALB.
2. Configure listeners on Port 80 (HTTP) and 443 (HTTPS via AWS ACM Certificate).
3. Create Target Groups pointing to Port 3000 (Frontend) and Port 5000 (Backend API).
4. Define routing rules:
   - Path `/api/*` routes to Backend Target Group.
   - Default routing to Frontend Target Group.

### 5. Setup CloudFront (Optional for scale)
Point a CloudFront distribution to your ALB domain name to cache static frontend assets globally.

## Monitoring with CloudWatch
The `docker-compose.yml` is already configured to output logs via `json-file`. 
Install the CloudWatch agent on your EC2 instance to stream these files to AWS CloudWatch Logs automatically.
