resource "kubernetes_config_map" "backend_config" {
  metadata {
    name = "backend-config"
    namespace = kubernetes_namespace.vidshare.metadata[0].name
  }
  data = {
    PORT = var.backend_port
  }
}

resource "kubernetes_deployment" "backend" {
  metadata {
    name = "backend-deployment"
    namespace = kubernetes_namespace.vidshare.metadata[0].name
  }
  spec {
    selector {
      match_labels = {
        app = "backend"
      }
    }
    replicas = 1
    template {
      metadata {
        labels = {
          app = "backend"
        }
      }
      spec {
        image_pull_secrets {
          name = kubernetes_secret.aws_ecr_cred.metadata[0].name
        }
        container {
          name = "backend"
          image = var.backend_image
          image_pull_policy = "Always"
          port {
            container_port = var.backend_port
          }
          env_from {
            config_map_ref {
              name = kubernetes_config_map.backend_config.metadata[0].name
            }
          }
          env_from {
            secret_ref {
              name = kubernetes_secret.mongo_secrets.metadata[0].name
            }
          }
          readiness_probe {
            http_get {
              path = "/api/health"
              port = var.backend_port
            }
            initial_delay_seconds = 5
            period_seconds = 10
          }
          liveness_probe {
            http_get {
              path = "/api/health"
              port = var.backend_port
            }
            initial_delay_seconds = 15
            period_seconds = 10
          }
        }
      }
    }
  }
}

resource "kubernetes_service" "backend" {
  metadata {
    name = "backend-svc"
    namespace = kubernetes_namespace.vidshare.metadata[0].name
  }
  spec {
    type = "NodePort"
    selector = {
      app = "backend"
    }
    port {
      port = var.backend_port
      target_port = var.backend_port
      node_port = 30031
    }
  }
}
