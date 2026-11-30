#!/usr/bin/env bash
# One-time preparation of a fresh Ubuntu 24.04 LTS VPS for HPL Peptides.
# Run as root:  sudo bash deploy/setup-vps.sh
# Installs Docker, a firewall (SSH only — the site is served through Cloudflare
# Tunnel, so no web ports are opened), automatic security updates, fail2ban,
# rclone and gpg for backups, and a daily backup cron job.
set -euo pipefail
[ "$(id -u)" = 0 ] || { echo "run as root (sudo)"; exit 1; }
. /etc/os-release
[ "$ID" = ubuntu ] || echo "warning: tested on Ubuntu 24.04 LTS, this is $PRETTY_NAME"

REPO_DIR=$(cd "$(dirname "$0")/.." && pwd)
export DEBIAN_FRONTEND=noninteractive

apt-get update
apt-get -y upgrade
apt-get install -y ca-certificates curl gnupg ufw fail2ban unattended-upgrades rclone git

# Docker Engine + Compose plugin from Docker's official repository
install -m 0755 -d /etc/apt/keyrings
curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
chmod a+r /etc/apt/keyrings/docker.asc
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $VERSION_CODENAME stable" \
  > /etc/apt/sources.list.d/docker.list
apt-get update
apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
systemctl enable --now docker

# Rotate container logs so they can't fill the disk
cat > /etc/docker/daemon.json <<'JSON'
{ "log-driver": "json-file", "log-opts": { "max-size": "20m", "max-file": "5" } }
JSON
systemctl restart docker

# Firewall: SSH only. Cloudflare Tunnel needs no inbound ports.
ufw default deny incoming
ufw default allow outgoing
ufw allow OpenSSH
ufw --force enable

# Automatic security updates + brute-force protection for SSH
dpkg-reconfigure -f noninteractive unattended-upgrades
systemctl enable --now fail2ban

# Daily encrypted off-site backup at 03:17 server time
chmod +x "$REPO_DIR/deploy/backup.sh" "$REPO_DIR/deploy/restore.sh"
cat > /etc/cron.d/hpl-backup <<CRON
17 3 * * * root $REPO_DIR/deploy/backup.sh >> /var/log/hpl-backup.log 2>&1
CRON

echo
echo "Done. Next steps are in deploy/README.md (fill in deploy/.env, configure rclone, start the stack)."
