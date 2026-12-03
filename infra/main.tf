data "hcloud_ssh_key" "deployer" {
  name = "terraform-hetzner"
}

data "hcloud_firewalls" "all" {}

locals {
  matched_firewalls = [
    for fw in data.hcloud_firewalls.all.firewalls : fw
    if fw.name == "${var.server_name}-fw"
  ]
  resolved_firewall_id = length(local.matched_firewalls) > 0 ? local.matched_firewalls[0].id : hcloud_firewall.web_ssh[0].id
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
  ssh_keys     = [data.hcloud_ssh_key.deployer.id]
  firewall_ids = [local.resolved_firewall_id]

  user_data = <<-EOF
    #cloud-config
    package_update: true
    packages:
      - ca-certificates
      - curl
      - gnupg
      - docker.io
      - docker-compose-plugin
    runcmd:
      - systemctl enable --now docker
  EOF
}
