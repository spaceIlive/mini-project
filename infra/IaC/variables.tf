variable "kubernetes_config_path" {
  type = string
  default = "~/.kube/config"
}
variable "aws_region" {
  type = string
}
variable "backend_image" {
  type = string
}
variable "frontend_image" {
  type = string
}
variable "backend_url" {
  type = string
}
variable "backend_port" {
  type = number
}
variable "mongo_host" {
  type = string
}
variable "mongo_database" {
  type = string
}
variable "mongo_user" {
  type = string
}
variable "mongo_password" {
  type = string
}
variable "mongo_pv_host_path" {
  type = string
  default = "/tmp/dummy"
}
