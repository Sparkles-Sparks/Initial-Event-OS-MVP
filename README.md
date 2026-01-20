# Event OS – Event Management & Operations System

## Überblick

Dieses Projekt ist ein modulares Event-Operations-System, das auf

- Ubuntu 24.04
- Node.js + TypeScript (Backend)
- PostgreSQL (Datenbank)
- n8n (Workflow- und Integrations-Layer)
- React-Frontends (geplant)

basiert.

Der aktuelle Stand bildet das technische Grundgerüst für die ersten Ausbaustufen:

- Single-Event-Core (genau ein aktives Event im System)
- Ticketing & Teilnehmerregistrierung (folgt)
- Onsite-Check-in & Badges (folgt)
- Basis-Reporting & Monitoring (folgt)

## Architektur auf hoher Ebene

- **Backend** (`./backend`)
  - Node.js + TypeScript mit NestJS-Struktur.
  - Stellt eine REST-API bereit, aktuell mit einem `event-core`-Modul und Health-Check.
- **Datenbank**
  - PostgreSQL-Container via `docker-compose` (noch nicht vom Backend angebunden, das folgt).
- **n8n**
  - Läuft als eigener Container.
  - Später: Webhooks vom Backend (z. B. `participant.registered`, `ticket.paid`) und Integrationen zu Payment, CRM, Buchhaltung, E-Mail/SMS/Push.
- **Frontends**
  - Noch nicht angelegt.
  - Geplant: Admin-UI, Onsite-Check-in-PWA, Teilnehmer-Portal.

## Projektstruktur

- `README.md` – Dieses Dokument mit Architektur- und Start-Informationen.
- `docker-compose.yml` – Orchestriert Backend, PostgreSQL und n8n.
- `backend/` – Backend-Service (Node.js/TypeScript, Nest-Struktur).
  - `package.json` – Abhängigkeiten und NPM-Skripte.
  - `tsconfig.json` – TypeScript-Konfiguration.
  - `src/main.ts` – Einstiegspunkt der Anwendung.
  - `src/app.module.ts` – Root-Modul des Backends.
  - `src/modules/event-core/` – Modul für den Single-Event-Core (erste, sehr einfache Version).

Weitere Module (Ticketing, Teilnehmer, Hotel, Sessions, Badges, User/Rollen, Reporting) werden als eigene Module unter `src/modules/` folgen.

## Lokale Entwicklung (Backend)

Voraussetzungen:

- Node.js (empfohlen: 20.x)
- npm

Schritte:

1. Abhängigkeiten installieren:

   ```bash
   cd backend
   npm install
   ```

2. Backend im Entwicklungsmodus starten:

   ```bash
   npm run start:dev
   ```

3. API testen:

   - Health-Endpoint: `GET http://localhost:3000/api/event-core/health`
   - Platzhalter für aktives Event: `GET http://localhost:3000/api/event-core/active-event`

## Docker-Setup (Backend + PostgreSQL + n8n)

Voraussetzungen:

- Docker
- docker-compose

Schritte:

1. Im Projekt-Root ausführen:

   ```bash
   docker-compose up --build
   ```

2. Erwartete Dienste:

   - Backend: `http://localhost:3000/api`
   - PostgreSQL: Port `5432` auf dem Host.
   - n8n: `http://localhost:5678/`

Das Backend nutzt die Datenbank derzeit noch nicht. Diese Anbindung (z. B. via TypeORM oder Prisma) wird in den nächsten Schritten ergänzt.

## Nächste geplante Schritte

- Domänen- und Datenmodell für Single-Event-Core (Event, Status, Versionierung, Test-/Live-Modus).
- Datenbankanbindung (PostgreSQL) für Events.
- Endpunkte zum Anlegen/Ändern des einen aktiven Events.
- Vorbereitung der Ticketing- und Teilnehmer-Module.
