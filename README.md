# Poschtilischte – Modul 324

Autor des Starter-Projekts: [Alexander Schenkel](mailto:alexander.schenkel@bztf.ch), [BZT Frauenfeld](https://www.bztf.ch/)

Diese [ExpressJS](https://expressjs.com)-Applikation basiert auf dem Starter-Projekt für das ICT-Modul 324, DevOps-Prozesse anwenden. Das Projekt wird zu einer Web-Applikation zur Verwaltung von Einkaufslisten weiterentwickelt.

Die Applikation stellt aktuell Folgendes zur Verfügung:

- Eine Node.js-Applikation mit dem ExpressJS-Framework und Nunjucks-Templates
- Die Index-Route `/` und die JSON-Demo-Route `/json-demo`
- Die Seite `/shopping-lists` zum Anzeigen und Erstellen von Einkaufslisten
- Eine SQLite-Demo-Datenbank ([Chinook](https://www.sqlitetutorial.net/sqlite-sample-database/)) mit automatischer Initialisierung der Einkaufslisten-Tabelle
- Wiederverwendbare Backend-Validierung für Einkaufslisten und Produkte
- Automatisierte Unit-Tests mit Jest und Integrationstests mit Supertest und SQLite
- Automatisierte Codequalitätsprüfungen mit ESLint, Prettier und Husky
- Eine containerisierte Produktionsumgebung mit Docker
- Eine Jenkins-CI-Umgebung für automatisierte Qualitätsprüfungen

## Voraussetzungen

- Node.js 24
- npm
- Git
- Docker Desktop oder Docker Engine mit Docker Compose v2 (Unterstützung von `--wait`)
- Laufende Docker-Umgebung
- Internetzugang für den Repository-Checkout, npm-Abhängigkeiten und Docker-Images

## Entwicklungsumgebung einrichten (K6)

Repository klonen und in das Projektverzeichnis wechseln:

```bash
git clone https://github.com/Lardomir/Postiliste.git
cd Postiliste
```

Anschliessend die vollständige Entwicklungsumgebung mit einem Kommando einrichten:

```bash
npm run dev:setup
```

Dieses Kommando führt folgende Schritte automatisch aus:

1. Installation aller npm-Abhängigkeiten anhand der `package-lock.json` mittels `npm ci`.
2. Einrichtung der Git-Hooks mit Husky über das npm-Prepare-Script.
3. Ausführung der Qualitätsprüfungen mit ESLint, Prettier und Jest (inklusive Integrationstests).
4. Erstellung der benötigten Docker-Images für die Applikation und Jenkins sowie Bezug der weiteren Images.
5. Start der Docker-Container für Postiliste, PostgreSQL, smtp4dev und Jenkins.
6. Automatische Konfiguration der Jenkins-CI-Umgebung mittels Jenkins Configuration as Code.
7. Warten auf die definierten Healthchecks beziehungsweise auf den laufenden Zustand der Container.

Schlägt einer der Schritte fehl, wird das Setup mit einem Fehler beendet. Nach der Fehlerbehebung kann das Kommando erneut ausgeführt werden.

Eine manuelle Installation der Projektabhängigkeiten, Erstellung der Images oder Einrichtung des Jenkins-Jobs ist nicht erforderlich. Auf einer neuen Jenkins-Instanz muss gegebenenfalls einmalig ein Build gestartet werden, damit die im Jenkinsfile definierte SCM-Polling-Konfiguration registriert wird.

### Verfügbare Dienste

| Dienst         | Adresse                               |
| -------------- | ------------------------------------- |
| Postiliste     | http://localhost:3000                 |
| Einkaufslisten | http://localhost:3000/shopping-lists  |
| smtp4dev       | http://localhost:8025                 |
| Jenkins        | http://localhost:8080                 |
| PostgreSQL     | `db:5432` (intern im Docker-Netzwerk) |

Die Adressen beziehen sich auf die Standardkonfiguration. Die Ports können über eine lokale `.env`-Datei angepasst werden.

Status überprüfen:

```bash
docker compose ps
```

Entwicklungsumgebung stoppen:

```bash
npm run docker:down
```

Die persistenten Docker-Volumes bleiben dabei erhalten.

## Applikation lokal starten

Alternativ kann die Applikation ausserhalb von Docker gestartet werden. Dazu müssen die npm-Abhängigkeiten installiert sein. Falls die Docker-Applikation bereits auf Port 3000 läuft, muss diese zuerst gestoppt oder der veröffentlichte Docker-Port geändert werden.

```bash
npm ci
npm start
```

Die Applikation ist unter http://localhost:3000 erreichbar.

Für die Entwicklung mit automatischem Neustart:

```bash
npm run serve
```

## Verfügbare npm-Kommandos

| Kommando                 | Beschreibung                                                                     | Verwendung                                         |
| ------------------------ | -------------------------------------------------------------------------------- | -------------------------------------------------- |
| `npm ci`                 | Installiert die Abhängigkeiten anhand der Lock-Datei und richtet Husky ein.      | Nach dem Klonen oder bei geänderten Abhängigkeiten |
| `npm start`              | Startet die Applikation lokal.                                                   | Lokaler Betrieb                                    |
| `npm run serve`          | Startet die Applikation mit Nodemon.                                             | Entwicklung                                        |
| `npm test`               | Führt alle Jest-Tests aus.                                                       | Nach Code-Änderungen                               |
| `npm test -- --coverage` | Führt alle Tests aus und erstellt einen Coverage-Report.                         | Überprüfung der Testabdeckung                      |
| `npm run lint`           | Prüft den Code mit ESLint.                                                       | Nach Code-Änderungen                               |
| `npm run format`         | Formatiert den Code mit Prettier.                                                | Vor einem Commit                                   |
| `npm run format:check`   | Prüft die Formatierung.                                                          | Vor einem Commit                                   |
| `npm run quality`        | Führt Linting, Formatierungsprüfung und Tests aus.                               | Vor einem Commit oder Merge                        |
| `npm run docker:up`      | Erstellt Docker-Images, startet die Container und wartet auf deren Bereitschaft. | Umgebung starten oder aktualisieren                |
| `npm run docker:down`    | Stoppt und entfernt die Compose-Container.                                       | Umgebung stoppen                                   |
| `npm run docker:logs`    | Zeigt die Container-Logs fortlaufend an.                                         | Fehleranalyse                                      |
| `npm run dev:setup`      | Richtet die gesamte Entwicklungs- und CI-Umgebung ein.                           | Nach dem Klonen                                    |
| `npm run prepare`        | Richtet Husky ein, sofern die Umgebung lokale Git-Hooks benötigt.                | Automatisch bei `npm ci` oder `npm install`        |

## Quality Gate

```bash
npm run quality
```

Das Quality Gate führt die folgenden Prüfungen aus:

1. ESLint
2. Prettier-Formatierungsprüfung
3. Jest-Tests

Schlägt eine Prüfung fehl, wird das Quality Gate mit einem Fehler beendet. Durch die Verknüpfung der Kommandos mit `&&` werden die nachfolgenden Prüfungen in diesem Fall nicht ausgeführt.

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

Dieser Befehl führt alle Jest-Tests (Unit- und Integrationstests) aus und zeigt an, welche Tests erfolgreich waren und welche fehlgeschlagen sind.

Die Tests werden ebenfalls automatisch als Bestandteil des Quality Gates, des Husky Pre-Commit-Hooks und der Jenkins-Pipeline ausgeführt.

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

Die Validierungsfunktionen können unabhängig von Express und der Datenbank getestet werden. Die Validierung von Einkaufslisten wird bereits in der POST-Route `/shopping-lists` verwendet. Die Produkt-Validierung steht für die weitere Backend-Entwicklung zur Verfügung.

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

### Integrationstests

Im Gegensatz zu Unit-Tests überprüfen Integrationstests das Zusammenspiel mehrerer Komponenten der Applikation.

Die Datei `tests/shopping-lists.integration.test.js` enthält Integrationstests für Einkaufslisten mit Jest, Supertest und einer echten SQLite-Testdatenbank. Der Datenbankzugriff wird nicht gemockt.

Der konstruktive Integrationstest überprüft folgenden Ablauf:

1. Formulardaten werden mittels HTTP-POST-Anfrage an `/shopping-lists` gesendet.
2. Das Express-Backend validiert die Eingabedaten.
3. Die Daten werden in einer echten SQLite-Testdatenbank gespeichert.
4. Der Test überprüft die Weiterleitung und die gespeicherten Daten direkt mittels SQL-Abfrage.
5. Eine HTTP-GET-Anfrage überprüft, ob die gespeicherte Einkaufsliste im Frontend angezeigt wird.

Der destruktive Integrationstest sendet eine Einkaufsliste mit einem leeren Titel und überprüft, ob die Anfrage mit HTTP-Status 400 abgelehnt wird und keine Daten in der Testdatenbank gespeichert werden.

### Test-Datenbank einrichten

Die Test-Datenbank wird automatisch durch die Integrationstests eingerichtet. Es ist weder eine manuelle Datenbankinstallation noch ein laufender PostgreSQL-Container erforderlich.

- Vor jedem Test erstellt `beforeEach` eine neue SQLite-Datenbank mit `new sqlite3.Database(":memory:")`.
- `initializeDatabase(db)` erstellt das benötigte Datenbankschema.
- `createApp(db)` verbindet die Express-Applikation mit der Test-Datenbank.
- Nach jedem Test schliesst `afterEach` die Datenbank. Die In-Memory-Daten gehen dabei verloren.

Damit sind die Tests voneinander isoliert und verändern keine Daten in `chinook.db` oder PostgreSQL.

Nach der Installation der npm-Abhängigkeiten können alle Tests oder gezielt die Integrationstests ausgeführt werden:

```bash
npm ci
npm test
npm test -- --runTestsByPath tests/shopping-lists.integration.test.js
```

## Docker-Produktionsumgebung

### Voraussetzungen

- Docker Desktop oder Docker Engine

### Docker-Image erstellen

```bash
docker build -t postiliste:latest -f docker/webapp/Dockerfile .
```

### Container starten

```bash
docker run -d --name postiliste -p 127.0.0.1:3000:3000 postiliste:latest
```

Die Applikation ist unter http://localhost:3000 erreichbar. Falls der Compose-App-Container bereits läuft, muss der Port zuerst freigegeben werden.

Das Docker-Image enthält den Applikationscode und sämtliche benötigten Produktionsabhängigkeiten. Der Container benötigt keine Bind-Mounts für den Applikationscode und wird mit dem Benutzer `node` statt `root` ausgeführt.

### Logs anzeigen

```bash
docker logs postiliste
```

### Container stoppen und entfernen

```bash
docker stop postiliste
docker rm postiliste
```

Die aktuelle SQLite-Datenbank `chinook.db` befindet sich im Image. Änderungen an dieser Datenbank sind ohne ein zusätzliches Volume nicht über das Entfernen und Neuerstellen des Applikationscontainers hinaus persistent. Die Anbindung an die persistente PostgreSQL-Datenbank ist ein späterer Arbeitsschritt.

## Docker-Compose-Umgebung

Die Entwicklungsumgebung besteht aus vier Docker-Containern:

- Postiliste: Node.js- und Express-Applikation
- PostgreSQL: Relationale Datenbank
- smtp4dev: Lokaler SMTP-Server zum Testen von E-Mails
- Jenkins: Continuous-Integration-Server

### Umgebung starten

```bash
npm run docker:up
```

Das npm-Kommando führt intern folgenden Befehl aus:

```bash
docker compose up -d --build --wait
```

Dabei werden die benötigten Images erstellt oder bezogen und alle Container gestartet. Die Applikation wartet beim Start auf die Bereitschaft von PostgreSQL. Für die Applikation, PostgreSQL und Jenkins sind Healthchecks definiert. Bei smtp4dev wird auf den laufenden Zustand des Containers gewartet.

### Verfügbare Dienste

| Dienst     | Adresse               |
| ---------- | --------------------- |
| Postiliste | http://localhost:3000 |
| smtp4dev   | http://localhost:8025 |
| Jenkins    | http://localhost:8080 |
| PostgreSQL | `db:5432` (intern)    |

### Konfiguration

Die Konfiguration erfolgt über Umgebungsvariablen. Eine Vorlage befindet sich in `.env.example`. Optional kann eine lokale `.env`-Datei erstellt werden, um die Standardwerte zu überschreiben.

| Variable                 | Standardwert         | Zweck                                       |
| ------------------------ | -------------------- | ------------------------------------------- |
| `APP_PORT`               | `3000`               | Veröffentlichter Port der Applikation       |
| `POSTGRES_DB`            | `postiliste`         | Name der PostgreSQL-Datenbank               |
| `POSTGRES_USER`          | `postiliste`         | PostgreSQL-Benutzer                         |
| `POSTGRES_PASSWORD`      | Siehe `.env.example` | Passwort für PostgreSQL                     |
| `SMTP_WEB_PORT`          | `8025`               | Port der smtp4dev-Weboberfläche             |
| `JENKINS_PORT`           | `8080`               | Port der Jenkins-Weboberfläche              |
| `JENKINS_ADMIN_PASSWORD` | Siehe `.env.example` | Passwort des lokalen Jenkins-Administrators |

Die Standardwerte erlauben einen Start ohne manuelles Erstellen einer `.env`-Datei. Die Standardpasswörter sind ausschliesslich für die lokale Entwicklungsumgebung vorgesehen. Eigene Passwörter sollen in der lokalen `.env`-Datei hinterlegt werden, welche durch `.gitignore` vom Repository ausgeschlossen ist.

Bei einem bereits initialisierten PostgreSQL-Volume ändert eine Anpassung von `POSTGRES_PASSWORD` nicht automatisch das bestehende Datenbankpasswort.

Postiliste, smtp4dev und Jenkins sind standardmässig nur über localhost erreichbar. PostgreSQL ist nicht direkt auf dem Host veröffentlicht.

### Persistente Volumes

| Volume          | Verwendung                                     |
| --------------- | ---------------------------------------------- |
| `postgres_data` | PostgreSQL-Datenbankdaten                      |
| `smtp4dev_data` | smtp4dev-Daten                                 |
| `jenkins_data`  | Jenkins-Konfiguration, Jobs und Build-Historie |

Die Volumes bleiben nach `docker compose down` erhalten. Der Befehl `docker compose down -v` entfernt diese Volumes und löscht die darin gespeicherten Daten.

### Status und Logs anzeigen

```bash
docker compose ps
npm run docker:logs
```

Logs eines bestimmten Dienstes können beispielsweise so angezeigt werden:

```bash
docker compose logs jenkins
docker compose logs app
```

### Umgebung stoppen

```bash
npm run docker:down
```

Die Applikation verwendet aktuell noch SQLite. PostgreSQL und smtp4dev stehen bereits als Dienste bereit, werden aber noch nicht durch die Applikation verwendet. Die entsprechenden Anbindungen erfolgen in separaten Arbeitsschritten.

## Continuous Integration mit Jenkins (K8)

Jenkins überprüft automatisch die Qualität des Quellcodes. Die CI-Umgebung wird zusammen mit den übrigen Docker-Diensten durch `npm run dev:setup` oder `npm run docker:up` erstellt und gestartet.

### Jenkins einrichten und öffnen

Die Konfiguration ist Teil des Git-Repositorys:

- `docker/jenkins/Dockerfile`: Erstellt das Jenkins-Image inklusive Node.js, npm und benötigten Plugins.
- `docker/jenkins/jenkins.yaml`: Konfiguriert Jenkins mittels Jenkins Configuration as Code und erstellt den Job `Postiliste-CI`.
- `Jenkinsfile`: Definiert die Pipeline und ihre Stages.

Jenkins ist unter http://localhost:8080 erreichbar. Der Benutzername lautet `admin`. Das Standardpasswort ist in `.env.example` dokumentiert und kann über `JENKINS_ADMIN_PASSWORD` angepasst werden.

Der Job `Postiliste-CI` wird automatisch eingerichtet und verwendet standardmässig den Branch `main`. Auf einer neuen Jenkins-Instanz den Job öffnen und gegebenenfalls einmalig **Build Now** wählen, um die Pipeline zu initialisieren.

### Automatischer Pipeline-Start

Im `Jenkinsfile` ist folgender Trigger definiert:

```groovy
triggers {
    pollSCM('H/5 * * * *')
}
```

Jenkins prüft das GitHub-Repository ungefähr alle fünf Minuten auf Änderungen am konfigurierten Branch. Werden neue Änderungen erkannt, wird ein Build gestartet. Ohne Änderungen findet kein neuer Build statt.

Ein lokaler Commit allein löst keinen Jenkins-Build aus. Änderungen müssen zuerst in den überwachten Remote-Branch gelangen, beispielsweise durch einen Push oder Merge nach `main`. Ein Build kann ausserdem jederzeit manuell ausgelöst werden, sofern Jenkins läuft.

### Pipeline-Stages

| Stage                | Beschreibung                                                               |
| -------------------- | -------------------------------------------------------------------------- |
| Checkout             | Bereinigt den Workspace und lädt den Quellcode aus GitHub.                 |
| Install dependencies | Überprüft Node.js und npm und installiert die Abhängigkeiten mit `npm ci`. |
| Quality Gate         | Führt `npm run quality` aus (ESLint, Prettier und Jest).                   |

Schlägt ein Kommando fehl, wird die Pipeline mit dem Status `FAILURE` beendet. Sind alle Prüfungen erfolgreich, erhält die Pipeline den Status `SUCCESS`.

Die Ergebnisse und die vollständige Konsolenausgabe sind im jeweiligen Jenkins-Build einsehbar.

In der CI-Umgebung werden die lokalen Git-Hooks mittels `CI=true` und `HUSKY=0` deaktiviert. Jenkins führt die Qualitätsprüfungen selbst aus.

Der öffentliche GitHub-Checkout benötigt aktuell keinen Access Token. Die Einrichtung eines GitHub-Credentials für authentifizierte Checkouts sowie die Ausführung der Tests in einem durch Jenkins gebauten Applikations-Image sind noch separate Arbeitsschritte.

## Automatische Qualitätsprüfung mit Husky

Husky wird bei der Einrichtung der Entwicklungsumgebung automatisch installiert:

```bash
npm ci
```

Dies geschieht ebenfalls automatisch als Teil von `npm run dev:setup`.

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

## Automatische Datenbank-Migrationen

Die PostgreSQL-Datenbank wird beim Start der Applikation automatisch initialisiert und aktualisiert, sofern die Umgebungsvariable `DATABASE_URL` gesetzt ist.

Die SQL-Migrationen befinden sich im Verzeichnis `db/migrations/`. Die Dateien werden anhand ihrer fortlaufenden Nummerierung in der vorgesehenen Reihenfolge ausgeführt.

Die Tabelle `schema_migrations` speichert alle bereits erfolgreich ausgeführten Migrationen. Dadurch werden bestehende Migrationen nicht erneut ausgeführt.

Neue Migrationen werden innerhalb einer Datenbanktransaktion ausgeführt. Schlägt eine Migration fehl, werden die Änderungen zurückgesetzt und der Start der Applikation wird abgebrochen.

### Migrationen manuell ausführen

Innerhalb der Docker-Compose-Umgebung:

```bash
docker compose run --rm app npm run db:migrate
```

### Neue Migration erstellen

Für Änderungen am Datenbankschema wird eine neue SQL-Datei mit der nächsten fortlaufenden Nummer erstellt. Bereits ausgeführte Migrationen dürfen nicht nachträglich verändert werden.

Bestehende Daten bleiben bei kompatiblen Schema-Erweiterungen erhalten.

Die Einkaufslisten-Funktionen verwenden aktuell noch SQLite. Die vollständige Anbindung dieser Funktionen an PostgreSQL erfolgt in einem separaten Arbeitsschritt.

## PostgreSQL-Datenbank und Datenpersistenz

Innerhalb der Docker-Compose-Umgebung verwendet die Applikation PostgreSQL zur Speicherung der Einkaufslisten.

Die Verbindung wird über die Umgebungsvariable `DATABASE_URL` konfiguriert. Der PostgreSQL-Dienst läuft in einem separaten Container und verwendet das persistente Docker-Volume `postgres_data`.

Beim Start der Applikation werden ausstehende Datenbank-Migrationen automatisch ausgeführt. Anschliessend wird ein PostgreSQL Connection Pool eingerichtet.

### Datenpersistenz

Die Einkaufslisten bleiben auch nach dem Entfernen und Neuerstellen der Docker-Container erhalten.

Die Umgebung kann mit folgenden Kommandos neu erstellt werden:

```bash
docker compose down
docker compose up -d --wait
```

Die Daten können direkt in PostgreSQL überprüft werden:

```bash
docker compose exec db psql -U postiliste -d postiliste
```

Innerhalb von PostgreSQL können die gespeicherten Einkaufslisten abgefragt werden:

```sql
SELECT * FROM shopping_lists;
```

Das Kommando `docker compose down -v` löscht zusätzlich die persistenten Volumes und somit auch die gespeicherten Daten.

### Lokale Entwicklung und Tests

Ohne konfigurierte `DATABASE_URL` verwendet die Applikation weiterhin SQLite für die lokale Entwicklung.

Die bestehenden Integrationstests verwenden eine isolierte SQLite-In-Memory-Datenbank. Dadurch werden keine produktiven PostgreSQL-Daten durch die automatisierten Tests verändert.

Die ursprünglichen Chinook-Demo-Routen verwenden weiterhin SQLite.

## Continuous Deployment mit Jenkins (K9)

Die Jenkins-Pipeline überprüft, erstellt und deployt die Applikation automatisiert.

Nach einem erfolgreichen Checkout werden sämtliche Qualitätsprüfungen, Unit-Tests und Integrationstests ausgeführt. Anschliessend erstellt Jenkins ein versioniertes Docker-Produktionsimage sowie ein separates Test-Image.

### Automatisches Deployment

Ein Deployment erfolgt ausschliesslich für den Branch `main` und nur dann, wenn alle vorhergehenden Pipeline-Stages erfolgreich abgeschlossen wurden.

Das Produktionsimage erhält einen eindeutigen Tag nach folgendem Schema:

`postiliste:ci-<BUILD_NUMBER>`

Die bestehende Applikation wird mittels Docker Compose durch die neue Version ersetzt. PostgreSQL und smtp4dev werden bei Bedarf gestartet. Der Jenkins-Container wird während des Deployments nicht ersetzt.

Beim Start der Applikation werden ausstehende Datenbank-Migrationen automatisch ausgeführt.

### Deployment-Verifikation

Nach dem Deployment überprüft Jenkins:

- Den Zustand der Docker-Container.
- Die Version des gestarteten Applikationsimages.
- Die Erreichbarkeit der Einkaufslisten-Seite.
- Den erfolgreichen Abschluss des Healthchecks.

Schlägt eine Prüfung fehl, wird die Pipeline mit dem Status `FAILURE` beendet.

### Datenpersistenz

Die PostgreSQL-Daten werden im Docker-Volume `postgres_data` gespeichert. Beim Ersetzen des Applikationscontainers bleiben bestehende Einkaufslisten und Datenbankdaten erhalten.

### Konfiguration

Die Konfiguration erfolgt über Umgebungsvariablen. Die Datei `.env.example` enthält eine Vorlage für die lokale Konfiguration.

Über `APP_IMAGE` kann das zu verwendende Applikationsimage ausgewählt werden. Jenkins übernimmt den Namen des bestehenden Docker-Compose-Projekts sowie dessen relevante Konfigurationsvariablen.

Passwörter und Zugangsdaten dürfen nicht im Git-Repository gespeichert werden.

Der Jenkins-Container besitzt Zugriff auf den Docker-Socket, damit Images und Container erstellt und verwaltet werden können. Diese Konfiguration ist ausschliesslich für eine vertrauenswürdige lokale Entwicklungs- und CI-Umgebung vorgesehen.
