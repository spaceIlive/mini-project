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
    replicas = 1
    selector {
      match_labels = {
        app = "backend"
      }
    }
    template {
      metadata {
        labels = {
          app = "backend"
        }
      }
      spec {
        container {
          name  = "backend"
          image = var.backend_image
          image_pull_policy = "Never"
          port {
            container_port = var.backend_port
          }
          env_from {
            config_map_ref {
              # name=backend-config라는 구문 안에 있는 환경변수들을 자동으로 이 pod에 환경변수로 주입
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
    port {
      port = var.backend_port
      target_port = var.backend_port
      node_port = 30031
    }
    selector = {
      app = "backend"
    }
  }
}
