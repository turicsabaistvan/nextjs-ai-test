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
    write_files:
      - path: /etc/caddy/origin.pem
        permissions: "0644"
        encoding: b64
        content: ${base64encode(var.cloudflare_origin_cert)}
      - path: /etc/caddy/origin.key
        permissions: "0600"
        encoding: b64
        content: ${base64encode(var.cloudflare_origin_key)}
      - path: /etc/caddy/Caddyfile
        permissions: "0644"
        content: |
          ${var.domain_name} {
            tls /etc/caddy/origin.pem /etc/caddy/origin.key
            reverse_proxy 127.0.0.1:3000
          }
    runcmd:
      - install -m 0755 -d /etc/apt/keyrings
      - curl -fsSL https://download.docker.com/linux/debian/gpg -o /etc/apt/keyrings/docker.asc
      - chmod a+r /etc/apt/keyrings/docker.asc
      - echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/debian $(. /etc/os-release && echo "$VERSION_CODENAME") stable" > /etc/apt/sources.list.d/docker.list
      - apt-get update
      - apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
      - systemctl enable --now docker
      - if [ -n "${var.ghcr_token}" ]; then printf "%s\n" "${var.ghcr_token}" | docker login ghcr.io -u "${var.ghcr_user}" --password-stdin; fi
      - docker pull "${var.image_url}"
      - docker rm -f app caddy 2>/dev/null || true
      - docker run -d --name app --restart unless-stopped -p 127.0.0.1:3000:3000 "${var.image_url}"
      - docker run -d --name caddy --restart unless-stopped --network host -v /etc/caddy:/etc/caddy:ro -v caddy_data:/data -v caddy_config:/config caddy:alpine caddy run --config /etc/caddy/Caddyfile --adapter caddyfile
  EOF
}

resource "cloudflare_record" "app" {
  zone_id = var.cloudflare_zone_id
  name    = var.dns_record_name
  content = hcloud_server.app.ipv4_address
  type    = "A"
  proxied = true
  ttl     = 1
}
