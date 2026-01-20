#!/usr/bin/env bash
set -euo pipefail

echo "[Event OS] Installer for Ubuntu 24.04"

if [ "${EUID:-$(id -u)}" -ne 0 ]; then
  SUDO="sudo"
else
  SUDO=""
fi

if [ -f /etc/os-release ]; then
  . /etc/os-release
  if [ "${ID}" != "ubuntu" ] || [ "${VERSION_ID}" != "24.04" ]; then
    echo "[WARN] Dieses Skript ist für Ubuntu 24.04 getestet. Aktuelles System: ${PRETTY_NAME}" >&2
  fi
fi

if ! command -v docker >/dev/null 2>&1; then
  echo "[INFO] Docker nicht gefunden. Installiere Docker Engine ..."
  ${SUDO} apt-get update -y
  ${SUDO} apt-get install -y ca-certificates curl gnupg lsb-release
  ${SUDO} install -m 0755 -d /etc/apt/keyrings
  if [ ! -f /etc/apt/keyrings/docker.gpg ]; then
    curl -fsSL https://download.docker.com/linux/ubuntu/gpg | ${SUDO} gpg --dearmor -o /etc/apt/keyrings/docker.gpg
    ${SUDO} chmod a+r /etc/apt/keyrings/docker.gpg
  fi
  echo \
    "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
    $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
    ${SUDO} tee /etc/apt/sources.list.d/docker.list > /dev/null

  ${SUDO} apt-get update -y
  ${SUDO} apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
fi

if ! docker info >/dev/null 2>&1; then
  echo "[ERROR] Docker-Daemon läuft nicht. Bitte Docker starten und Skript erneut ausführen." >&2
  exit 1
fi

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "${SCRIPT_DIR}"

echo "[INFO] Baue und starte Event OS Stack mit docker compose ..."
docker compose up -d --build

echo ""
echo "[INFO] Event OS wird gestartet. Wichtige Endpunkte:"
echo "  Backend API:              http://localhost:3000/api"
echo "  n8n:                      http://localhost:5678/"
echo ""
echo "[INFO] Admin-Frontend (Entwicklung, separat starten):"
echo "  cd frontend-admin   && npm install && npm run dev"
echo "[INFO] Onsite Check-in Frontend (Entwicklung, separat starten):"
echo "  cd frontend-checkin && npm install && npm run dev"
echo ""
echo "[HINWEIS] Für Produktion solltest du in docker-compose.yml sinnvolle Secrets setzen (z.B. JWT_SECRET) und die Frontends bauen/servieren."
