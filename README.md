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

## Start

```shell
$ npm run serve
```

## Tests

```shell
$ npm run test
```
