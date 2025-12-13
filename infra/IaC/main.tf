terraform {
  backend "s3" {
    bucket         = "cas3135-2025-tfstates"
    key            = "cas3135-2019147605/final-project"
    dynamodb_table = "cas3135-terraform-locks"
    region         = "ap-northeast-2"
    encrypt        = true
  }

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }

    kubernetes = {
      source  = "hashicorp/kubernetes"
      version = "~> 2.29"
    }
  }

  required_version = ">= 1.5.0"
}

# AWS provider – ECR 토큰용
provider "aws" {
  region = var.aws_region
}

# Kubernetes provider – kubeconfig 경로는
# GitHub Actions에서 TF_VAR_kubernetes_config_path 로 주입
provider "kubernetes" {
  config_path = var.kubernetes_config_path
}

# K8s namespace (vidshare)
resource "kubernetes_namespace" "vidshare" {
  metadata {
    name = "vidshare"
  }
}