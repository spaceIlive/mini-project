resource "kubernetes_persistent_volume" "mongo_pv" {
  metadata {
    name = "mongo-pv"
    labels = {
      type = "local"
    }
  }
  spec {
    storage_class_name = "manual"
    capacity = {
      storage = "10Gi"
    }
    access_modes = ["ReadWriteOnce"]
    persistent_volume_source {
      host_path {
        path = var.mongo_pv_host_path
      }
    }
  }
}

resource "kubernetes_persistent_volume_claim" "mongo_pvc" {
  metadata {
    name = "mongo-pvc"
    namespace = kubernetes_namespace.vidshare.metadata[0].name
  }
  spec {
    storage_class_name = "manual"
    access_modes = ["ReadWriteOnce"]
    resources {
      requests = {
        storage = "10Gi"
      }
    }
  }
}

resource "kubernetes_secret" "mongo_secrets" {
  metadata {
    name = "mongo-secrets"
    namespace = kubernetes_namespace.vidshare.metadata[0].name
  }
  data = {
    MONGO_HOST = var.mongo_host
    MONGO_DATABASE = var.mongo_database
    MONGO_USER = var.mongo_user
    MONGO_PASSWORD = var.mongo_password
  }
  type = "Opaque"
}

resource "kubernetes_deployment" "mongo" {
  metadata {
    name = "mongo-dpy"
    namespace = kubernetes_namespace.vidshare.metadata[0].name
  }
  spec {
    replicas = 1
    selector {
      match_labels = {
        app = "mongo"
      }
    }
    template {
      metadata {
        labels = {
          app = "mongo"
        }
      }
      spec {
        container {
          name = "mongo"
          image = "mongo:8.0"
          port {
            container_port = 27017
          }
          env {
            name = "MONGO_INITDB_ROOT_USERNAME"
            value_from {
              secret_key_ref {
                name = kubernetes_secret.mongo_secrets.metadata[0].name
                key = "MONGO_USER"
              }
            }
          }
          env {
            name = "MONGO_INITDB_ROOT_PASSWORD"
            value_from {
              secret_key_ref {
                name = kubernetes_secret.mongo_secrets.metadata[0].name
                key = "MONGO_PASSWORD"
              }
            }
          }
          volume_mount {
            name = "mongo-storage"
            mount_path = "/data/db"
          }
          liveness_probe {
            exec {
              command = ["sh", "-c", "echo 'db.runCommand(\"ping\").ok' | mongosh localhost:27017/test --quiet"]
            }
            initial_delay_seconds = 10
            period_seconds = 10
          }
        }
        volume {
          name = "mongo-storage"
          persistent_volume_claim {
            claim_name = kubernetes_persistent_volume_claim.mongo_pvc.metadata[0].name
          }
        }
      }
    }
  }
}

resource "kubernetes_service" "mongo" {
  metadata {
    name = "mongo-svc"
    namespace = kubernetes_namespace.vidshare.metadata[0].name
  }
  spec {
    type = "ClusterIP"
    port {
      port = 27017
    }
    selector = {
      app = "mongo"
    }
  }
}
