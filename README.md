# Starter-Projekt für Modul 324

Autor: [Alexander Schenkel](mailto:alexander.schenkel@bztf.ch), [BZT Frauenfeld](https://www.bztf.ch/)

Diese [ ExpressJS ](https://expressjs.com)-Applikation dient als Starter-Projekt für das ICT-Modul 324, DevOps-Prozesse anwenden.

Die Applikation stellt folgendes zur Verfügung:

- eine NodeJS-Applikation mit dem [ExpressJS](https://expressjs.com) Framework
- eine einfache, kleine Mini-Applikation mit 2 URL-Routen:
  - '/': die Index-Route
  - '/json-demo': Eine Route, die JSON-Daten liefert
- eine Demo-SQLite-Datenbank (die Demo-Datenbank [chinook](https://www.sqlitetutorial.net/sqlite-sample-database/))
- ein Demo, wie die Demo-SQLite-Datenbank mit ExpressJS und SQLite konnektiert und ausgelesen werden kann

## Setup

## Voraussetzungen

- Node.js 24
- npm
- Git

## Entwicklungsumgebung einrichten

Nach dem Klonen des Repositorys folgenden Befehl ausführen:

```bash
npm run dev:setup
```

Dieser Befehl installiert die Abhängigkeiten anhand der package-lock.json und führt alle Qualitätsprüfungen aus.

## Applikation starten

```bash
npm start
```

Die Applikation ist unter http://localhost:3000 erreichbar.

Für die Entwicklung mit automatischem Neustart:

```bash
npm run serve
```

## Verfügbare npm-Kommandos

| Kommando               | Beschreibung                                       | Verwendung                  |
| ---------------------- | -------------------------------------------------- | --------------------------- |
| `npm start`            | Startet die Applikation.                           | Normaler Betrieb            |
| `npm run serve`        | Startet die Applikation mit Nodemon.               | Entwicklung                 |
| `npm test`             | Führt alle Jest-Tests aus.                         | Nach Code-Änderungen        |
| `npm run lint`         | Prüft den Code mit ESLint.                         | Nach Code-Änderungen        |
| `npm run format`       | Formatiert den Code mit Prettier.                  | Vor einem Commit            |
| `npm run format:check` | Prüft die Formatierung.                            | Vor einem Commit            |
| `npm run quality`      | Führt Linting, Formatierungsprüfung und Tests aus. | Vor einem Commit oder Merge |
| `npm run dev:setup`    | Installiert Abhängigkeiten und prüft das Projekt.  | Nach dem Klonen             |

## Quality Gate

```bash
npm run quality
```

Das Quality Gate führt die folgenden Prüfungen aus:

1. ESLint
2. Prettier-Formatierungsprüfung
3. Jest-Tests

Schlägt eine Prüfung fehl, wird das Quality Gate mit einem Fehler beendet.

## Docker-Produktionsumgebung

### Voraussetzungen

- Docker Desktop oder Docker Engine

### Docker-Image erstellen

```bash
docker build -t postiliste:latest -f docker/webapp/Dockerfile .
```

### Container starten

```bash
docker run -d --name postiliste -p 3000:3000 postiliste:latest
```

Die Applikation ist unter http://localhost:3000 erreichbar.

Das Docker-Image enthält den Applikationscode und sämtliche benötigten Produktionsabhängigkeiten. Der Container benötigt keine Bind-Mounts und wird mit dem Benutzer `node` statt `root` ausgeführt.

### Logs anzeigen

```bash
docker logs postiliste
```

### Container stoppen und entfernen

```bash
docker stop postiliste
docker rm postiliste
```

Die aktuelle Demo-Datenbank befindet sich im Image. Eine persistente PostgreSQL-Datenbank wird in einem späteren Arbeitsschritt eingerichtet.

## Automatische Qualitätsprüfung mit Husky

Husky wird bei der Einrichtung der Entwicklungsumgebung automatisch installiert:

```bash
npm run dev:setup
```

Vor jedem Git-Commit wird durch den Pre-Commit-Hook automatisch das Quality Gate ausgeführt.

Dabei werden folgende Prüfungen durchgeführt:

- ESLint zur Überprüfung der Codequalität
- Prettier zur Überprüfung der Formatierung
- Jest zur Ausführung der automatisierten Tests

Schlägt eine dieser Prüfungen fehl, wird der Commit abgebrochen. Die Fehler müssen behoben werden, bevor der Commit erneut ausgeführt werden kann.

Das Quality Gate kann auch manuell ausgeführt werden:

```bash
npm run quality
```

In der Produktionsumgebung und in der CI-Umgebung werden keine lokalen Git-Hooks installiert.
