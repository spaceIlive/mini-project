resource "kubernetes_deployment" "frontend" {
  metadata {
    name = "frontend-deployment"
    namespace = kubernetes_namespace.vidshare.metadata[0].name
  }
  spec {
    replicas = 1
    selector {
      match_labels = {
        app = "frontend"
      }
    }
    template {
      metadata {
        labels = {
          app = "frontend"
        }
      }
      spec {
        container {
          name = "frontend"
          image = var.frontend_image
          image_pull_policy = "Never"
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
    port {
      port = 80
      target_port = 80
      node_port = 30030
    }
    selector = {
      app = "frontend"
    }
  }
}
