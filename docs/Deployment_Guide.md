# AWS Deployment Guide

This project includes an AWS CloudFormation template (`aws-cloudformation.yml`) to deploy the foundational infrastructure.

## Step-by-step Deployment

1. **Log in to AWS Console**
   Navigate to the **CloudFormation** service.

2. **Create Stack**
   - Click **Create stack** (With new resources).
   - Select **Upload a template file** and choose `cloud/aws-cloudformation.yml`.
   - Click Next.

3. **Configure Stack Details**
   - Stack name: `SmartTrafficSystem`
   - Review configuration and click Next.

4. **Deploy**
   - Acknowledge capabilities and create the stack.
   - Wait for the status to reach `CREATE_COMPLETE`.

5. **Post-Deployment Initialization**
   - Go to the **Outputs** tab of your stack to find the `ServerPublicIP`.
   - SSH into the EC2 instance:
     ```bash
     ssh -i your-key.pem ec2-user@<ServerPublicIP>
     ```
   - Clone the repository into the instance and run `docker-compose up -d`.

## Note on Database (RDS)
For production, it is recommended to spin up a managed Amazon RDS (MySQL) instance rather than running MySQL inside a container on the EC2 instance. Update the backend `.env` to point to the RDS endpoint.
