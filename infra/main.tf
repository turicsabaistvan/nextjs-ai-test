data "hcloud_ssh_keys" "all" {}

data "hcloud_firewalls" "all" {}

locals {
  normalized_pub_key = trimspace(var.ssh_public_key)

  matched_ssh_keys = [
    for k in data.hcloud_ssh_keys.all.ssh_keys : k
    if k.name == "${var.server_name}-key" || trimspace(k.public_key) == local.normalized_pub_key
  ]

  matched_firewalls = [
    for fw in data.hcloud_firewalls.all.firewalls : fw
    if fw.name == "${var.server_name}-fw"
  ]

  resolved_ssh_key_id  = length(local.matched_ssh_keys) > 0 ? local.matched_ssh_keys[0].id : hcloud_ssh_key.deployer[0].id
  resolved_firewall_id = length(local.matched_firewalls) > 0 ? local.matched_firewalls[0].id : hcloud_firewall.web_ssh[0].id
}

resource "hcloud_ssh_key" "deployer" {
  count      = length(local.matched_ssh_keys) > 0 ? 0 : 1
  name       = "${var.server_name}-key"
  public_key = local.normalized_pub_key
}

resource "hcloud_firewall" "web_ssh" {
  count = length(local.matched_firewalls) > 0 ? 0 : 1
  name  = "${var.server_name}-fw"

  rule {
    direction  = "in"
    protocol   = "tcp"
    port       = "22"
    source_ips = ["0.0.0.0/0", "::/0"]
  }

  rule {
    direction  = "in"
    protocol   = "tcp"
    port       = "80"
    source_ips = ["0.0.0.0/0", "::/0"]
  }

  rule {
    direction  = "in"
    protocol   = "tcp"
    port       = "443"
    source_ips = ["0.0.0.0/0", "::/0"]
  }
}

resource "hcloud_server" "app" {
  name         = var.server_name
  server_type  = var.server_type
  location     = var.location
  image        = var.image
  ssh_keys     = [local.resolved_ssh_key_id]
  firewall_ids = [local.resolved_firewall_id]
}
