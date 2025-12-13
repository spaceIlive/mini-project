resource "kubernetes_secret" "mongo_secrets" {
  metadata {
    name = "backend-secret"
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

