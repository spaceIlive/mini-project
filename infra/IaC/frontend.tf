resource "kubernetes_deployment" "frontend" {
  metadata {
    name = "frontend-deployment"
    namespace = kubernetes_namespace.vidshare.metadata[0].name
  }
  spec {
    selector {
      match_labels = {
        app = "frontend"
      }
    }
    replicas = 1
    template {
      metadata {
        labels = {
          app = "frontend"
        }
      }
      spec {
        image_pull_secrets {
          name = kubernetes_secret.aws_ecr_cred.metadata[0].name
        }
        container {
          name = "frontend"
          image = var.frontend_image
          image_pull_policy = "Always"
          port {
            container_port = 80
          }
          env {
            name = "VITE_BACKEND_BASE_URI"
            value = var.backend_url
          }
          readiness_probe {
            http_get {
              path = "/"
              port = 80
            }
            initial_delay_seconds = 5
            period_seconds = 10
          }
          liveness_probe {
            http_get {
              path = "/"
              port = 80
            }
            initial_delay_seconds = 15
            period_seconds = 10
          }
        }
      }
    }
  }
}

resource "kubernetes_service" "frontend" {
  metadata {
    name = "frontend-svc"
    namespace = kubernetes_namespace.vidshare.metadata[0].name
  }
  spec {
    type = "NodePort"
    selector = {
      app = "frontend"
    }
    port {
      port = 80
      target_port = 80
      node_port = 30030
    }
  }
}
