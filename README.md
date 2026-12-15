# Starter-Projekt für Modul 324

Autor: [Alexander Schenkel](mailto:alexander.schenkel@bztf.ch), [BZT Frauenfeld](https://www.bztf.ch/)

Diese [ExpressJS](https://expressjs.com)-Applikation dient als Starter-Projekt für das ICT-Modul 324, DevOps-Prozesse anwenden.

Die Applikation stellt Folgendes zur Verfügung:

- Eine NodeJS-Applikation mit dem [ExpressJS](https://expressjs.com) Framework
- Eine einfache Mini-Applikation mit zwei URL-Routen:
  - `/`: Die Index-Route
  - `/json-demo`: Eine Route, die JSON-Daten liefert
- Eine Demo-SQLite-Datenbank ([Chinook](https://www.sqlitetutorial.net/sqlite-sample-database/))
- Ein Beispiel für die Datenbankanbindung mit ExpressJS und SQLite
- Wiederverwendbare Backend-Validierung für Einkaufslisten und Produkte
- Automatisierte Unit-Tests mit Jest
- Automatisierte Codequalitätsprüfungen mit ESLint, Prettier und Husky
- Eine containerisierte Produktionsumgebung mit Docker

## Voraussetzungen

- Node.js 24
- npm
- Git

## Entwicklungsumgebung einrichten

Nach dem Klonen des Repositorys folgenden Befehl ausführen:

```bash
npm run dev:setup
```

Dieser Befehl installiert die Abhängigkeiten anhand der `package-lock.json`, richtet Husky ein und führt alle Qualitätsprüfungen aus.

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

| Kommando                 | Beschreibung                                             | Verwendung                    |
| ------------------------ | -------------------------------------------------------- | ----------------------------- |
| `npm start`              | Startet die Applikation.                                 | Normaler Betrieb              |
| `npm run serve`          | Startet die Applikation mit Nodemon.                     | Entwicklung                   |
| `npm test`               | Führt alle Jest-Tests aus.                               | Nach Code-Änderungen          |
| `npm test -- --coverage` | Führt alle Tests aus und erstellt einen Coverage-Report. | Überprüfung der Testabdeckung |
| `npm run lint`           | Prüft den Code mit ESLint.                               | Nach Code-Änderungen          |
| `npm run format`         | Formatiert den Code mit Prettier.                        | Vor einem Commit              |
| `npm run format:check`   | Prüft die Formatierung.                                  | Vor einem Commit              |
| `npm run quality`        | Führt Linting, Formatierungsprüfung und Tests aus.       | Vor einem Commit oder Merge   |
| `npm run dev:setup`      | Installiert Abhängigkeiten und prüft das Projekt.        | Nach dem Klonen               |

## Quality Gate

```bash
npm run quality
```

Das Quality Gate führt die folgenden Prüfungen aus:

1. ESLint
2. Prettier-Formatierungsprüfung
3. Jest-Tests

Schlägt eine Prüfung fehl, wird das Quality Gate mit einem Fehler beendet.

## Linting und Formatierung

### ESLint

ESLint überprüft den Quellcode mittels statischer Codeanalyse auf mögliche Fehler, schlechte Programmierpraktiken und Verstösse gegen definierte Regeln.

Die Konfiguration befindet sich in `eslint.config.mjs`.

```bash
npm run lint
```

### Prettier

Prettier sorgt für eine einheitliche Formatierung des Quellcodes.

Die Formatierungsregeln befinden sich in `.prettierrc`. Dateien und Verzeichnisse, die nicht formatiert werden sollen, werden in `.prettierignore` definiert.

Code automatisch formatieren:

```bash
npm run format
```

Formatierung überprüfen:

```bash
npm run format:check
```

## Automatisierte Tests mit Jest (K5)

Für automatisierte Unit-Tests wird das Node.js-Test-Framework Jest verwendet. Jest ist als Entwicklungsabhängigkeit in der `package.json` definiert.

Die Testdateien befinden sich im Verzeichnis `tests/`.

### Unit-Tests ausführen

```bash
npm test
```

Dieser Befehl führt alle Jest-Tests aus und zeigt an, welche Tests erfolgreich waren und welche fehlgeschlagen sind.

Die Tests werden ebenfalls automatisch als Bestandteil des Quality Gates und des Husky Pre-Commit-Hooks ausgeführt.

### Backend-Validierung

Die Datei `validation.js` enthält wiederverwendbare Funktionen zur Validierung von Einkaufslisten und Produkten.

Folgende Funktionen stehen zur Verfügung:

| Funktion                 | Beschreibung                                                  |
| ------------------------ | ------------------------------------------------------------- |
| `validateText()`         | Überprüft Datentyp, Pflichtfelder und maximale Zeichenanzahl. |
| `validateShoppingList()` | Validiert Titel und Beschreibung einer Einkaufsliste.         |
| `validateProduct()`      | Validiert Name und Beschreibung eines Produkts.               |

Für die Validierung gelten folgende Regeln:

- Titel und Produktnamen sind Pflichtfelder.
- Titel und Produktnamen dürfen maximal 100 Zeichen enthalten.
- Beschreibungen sind optional und dürfen maximal 500 Zeichen enthalten.
- Ungültige Datentypen werden abgelehnt.
- Leerzeichen am Anfang und Ende einer Eingabe werden entfernt.
- Ungültige Eingaben führen zu einer verständlichen Fehlermeldung.

Die Validierungsfunktionen können unabhängig von Express und der Datenbank getestet werden. Die Anbindung an die entsprechenden Express-Routen erfolgt im Rahmen der weiteren Backend-Entwicklung.

### Aufbau der Unit-Tests

Die Datei `tests/validation.test.js` enthält die Unit-Tests für die Backend-Validierung.

Dabei besteht folgender Unterschied:

- `validation.js`: Enthält die eigentliche Validierungslogik des Backends.
- `validation.test.js`: Importiert die Validierungsfunktionen und überprüft deren Verhalten anhand verschiedener Eingabewerte.

Mit Jest wird das tatsächliche Ergebnis einer Funktion mit dem erwarteten Ergebnis verglichen.

### Testarten

#### Konstruktive Tests

Konstruktive Tests überprüfen, ob gültige Eingabewerte korrekt verarbeitet werden.

Beispiele:

- Eine Einkaufsliste mit einem gültigen Titel wird akzeptiert.
- Ein Produkt mit einem gültigen Namen wird akzeptiert.
- Eine leere optionale Beschreibung wird akzeptiert.

#### Destruktive Tests

Destruktive Tests überprüfen, ob ungültige Eingabewerte korrekt abgelehnt werden.

Beispiele:

- Eine Einkaufsliste ohne Titel wird abgelehnt.
- Ein Titel, der nur aus Leerzeichen besteht, wird abgelehnt.
- Ein leerer Produktname wird abgelehnt.
- Eine Zahl anstelle eines Titels wird abgelehnt.
- Ein Titel mit mehr als 100 Zeichen wird abgelehnt.

Ein destruktiver Test ist erfolgreich, wenn der erwartete Fehler tatsächlich auftritt.

#### Eingabewerte-Bereiche und Grenzwerttests

Die Eingabewerte werden in gültige und ungültige Bereiche unterteilt. Grenzwerttests überprüfen insbesondere Werte direkt an den definierten Grenzen.

Für einen Einkaufslistentitel gelten folgende Eingabewerte-Bereiche:

| Zeichenanzahl        | Erwartetes Ergebnis |
| -------------------- | ------------------- |
| 0 Zeichen            | Ungültig            |
| 1 bis 100 Zeichen    | Gültig              |
| Mehr als 100 Zeichen | Ungültig            |

Die Zeichenanzahl wird nach dem Entfernen von führenden und abschliessenden Leerzeichen überprüft.

Die bestehenden Grenzwerttests überprüfen unter anderem:

- 0 Zeichen: Eingabe wird abgelehnt.
- 100 Zeichen: Eingabe wird akzeptiert.
- 101 Zeichen: Eingabe wird abgelehnt.

### Testabdeckung (Code Coverage)

Die Testabdeckung zeigt, welche Teile des Quellcodes durch die automatisierten Tests ausgeführt werden.

```bash
npm test -- --coverage
```

Um gezielt die Testabdeckung der Validierungslogik zu überprüfen:

```bash
npm test -- --coverage --collectCoverageFrom=validation.js
```

Jest stellt folgende Informationen zur Verfügung:

| Coverage        | Beschreibung                                            |
| --------------- | ------------------------------------------------------- |
| Statements      | Anteil der ausgeführten Anweisungen                     |
| Branches        | Anteil der ausgeführten Entscheidungspfade              |
| Functions       | Anteil der aufgerufenen Funktionen                      |
| Lines           | Anteil der ausgeführten Codezeilen                      |
| Uncovered Lines | Codezeilen, die durch die Tests nicht ausgeführt wurden |

Der Unterschied zwischen `npm test` und `npm test -- --coverage` besteht darin, dass beim zweiten Befehl zusätzlich die Testabdeckung gemessen wird.

Eine hohe Testabdeckung bedeutet nicht automatisch, dass der Quellcode fehlerfrei ist. Entscheidend sind ebenfalls sinnvolle Testfälle und korrekte erwartete Ergebnisse.

### HTML-Coverage-Report

Nach der Ausführung der Tests mit Coverage kann der generierte HTML-Report unter folgendem Pfad im Browser geöffnet werden:

```text
coverage/lcov-report/index.html
```

### Integrationstests (geplant)

Im Gegensatz zu Unit-Tests überprüfen Integrationstests das Zusammenspiel mehrerer Komponenten der Applikation.

Für die Einkaufslisten-Applikation ist ein Integrationstest mit einer echten Test-Datenbank vorgesehen.

Dabei soll folgender Ablauf überprüft werden:

1. Formulardaten werden mittels HTTP-Anfrage an das Express-Backend gesendet.
2. Das Backend validiert die Eingabedaten.
3. Die Daten werden in einer echten Test-Datenbank gespeichert.
4. Der Integrationstest überprüft die gespeicherten Daten direkt in der Datenbank.
5. Die erzeugten Testdaten werden nach dem Test entfernt.

Der Datenbankzugriff wird dabei nicht gemockt.

Eine separate Test-Datenbank stellt sicher, dass produktive Daten nicht durch automatisierte Tests verändert werden.

Das konkrete Vorgehen zur Einrichtung, Initialisierung und Bereinigung der Test-Datenbank wird nach der Implementierung der Integrationstests in diesem Abschnitt dokumentiert.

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

## Docker-Compose-Umgebung

Die Entwicklungsumgebung besteht aus drei Docker-Containern:

- Postiliste: Node.js- und Express-Applikation
- PostgreSQL: Relationale Datenbank
- smtp4dev: Lokaler SMTP-Server zum Testen von E-Mails

### Umgebung starten

```bash
docker compose up -d --build --wait
```

Dabei wird das Applikations-Image erstellt und alle benötigten Container werden gestartet.

### Verfügbare Dienste

| Dienst     | Adresse               |
| ---------- | --------------------- |
| Postiliste | http://localhost:3000 |
| smtp4dev   | http://localhost:8025 |
| PostgreSQL | db:5432 (intern)      |

### Konfiguration

Die Konfiguration erfolgt über Umgebungsvariablen. Eine Vorlage befindet sich in `.env.example`. Optional kann eine lokale `.env`-Datei erstellt werden, um die Standardwerte zu überschreiben.

Die Standardpasswörter sind ausschliesslich für die lokale Entwicklungsumgebung vorgesehen.

### Status und Logs anzeigen

```bash
docker compose ps
docker compose logs -f
```

### Umgebung stoppen

```bash
docker compose down
```

Die Daten von PostgreSQL und smtp4dev werden in persistenten Docker-Volumes gespeichert und bleiben nach dem Stoppen der Umgebung erhalten.

Die Applikation verwendet aktuell noch die SQLite-Demo-Datenbank. Die Anbindung an PostgreSQL und smtp4dev erfolgt in separaten Arbeitsschritten.

## Automatische Qualitätsprüfung mit Husky

Husky wird bei der Einrichtung der Entwicklungsumgebung automatisch installiert:

```bash
npm run dev:setup
```

Vor jedem normalen Git-Commit wird durch den Pre-Commit-Hook automatisch das Quality Gate ausgeführt.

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

### Funktionsweise des Pre-Commit-Hooks

Der Pre-Commit-Hook befindet sich in `.husky/pre-commit` und führt folgenden Befehl aus:

```bash
npm run quality
```

Sind alle Prüfungen erfolgreich, wird der Commit erstellt. Schlägt eine Prüfung fehl, wird die Erstellung des Commits verhindert.

Dadurch wird die Codequalität bereits während der Entwicklung sichergestellt.
