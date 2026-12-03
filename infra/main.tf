data "hcloud_ssh_keys" "existing" {
  with_selector = null
}

data "hcloud_firewalls" "existing" {
  with_selector = null
}

locals {
  existing_ssh_key = [
    for k in data.hcloud_ssh_keys.existing.ssh_keys : k
    if k.name == "${var.server_name}-key" || k.public_key == trimspace(var.ssh_public_key)
  ]
  existing_firewall = [
    for fw in data.hcloud_firewalls.existing.firewalls : fw
    if fw.name == "${var.server_name}-fw"
  ]
  ssh_key_id  = length(local.existing_ssh_key) > 0 ? local.existing_ssh_key[0].id : hcloud_ssh_key.deployer[0].id
  firewall_id = length(local.existing_firewall) > 0 ? local.existing_firewall[0].id : hcloud_firewall.web_ssh[0].id
}

resource "hcloud_ssh_key" "deployer" {
  count      = length(local.existing_ssh_key) > 0 ? 0 : 1
  name       = "${var.server_name}-key"
  public_key = trimspace(var.ssh_public_key)
}

resource "hcloud_firewall" "web_ssh" {
  count = length(local.existing_firewall) > 0 ? 0 : 1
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
  ssh_keys     = [local.ssh_key_id]
  firewall_ids = [local.firewall_id]
}
