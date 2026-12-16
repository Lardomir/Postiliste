# Poschtilischte – Modul 324

Autor des Starter-Projekts: [Alexander Schenkel](mailto:alexander.schenkel@bztf.ch), [BZT Frauenfeld](https://www.bztf.ch/)

Repository: [Lardomir/Postiliste](https://github.com/Lardomir/Postiliste)

Poschtilischte ist eine Web-Applikation zur Verwaltung von Einkaufslisten. Sie wird im Rahmen des ICT-Moduls 324 – DevOps-Prozesse anwenden – entwickelt. Das Projekt verwendet Node.js, ExpressJS, Nunjucks, relationale Datenbanken, Docker und Jenkins.

## Funktionsumfang und Entwicklungsstand

Aktuell können Einkaufslisten erstellt und angezeigt werden. Titel und Beschreibung werden im Backend validiert. Innerhalb der Docker-Compose-Umgebung werden die Einkaufslisten in PostgreSQL gespeichert. Ohne `DATABASE_URL` wird SQLite verwendet. Die ursprünglichen Chinook-Demo-Routen bleiben verfügbar.

Die Entwicklungs- und CI/CD-Umgebung beinhaltet reproduzierbare npm-Installationen, ESLint, Prettier, Husky, automatisierte Unit- und Integrationstests, Docker-Images, persistente Volumes, automatische Datenbank-Migrationen und eine Jenkins-Pipeline mit Deployment-Stages.

Benutzerverwaltung, Login und Logout, Zugriffskontrolle, Verantwortliche und Zuweisungen, Produktverwaltung, Abhaken von Produkten sowie E-Mail-Benachrichtigungen sind noch nicht vollständig umgesetzt. Die relationalen Tabellen für diese Funktionen sind bereits vorhanden. Das Projekt ist noch kein vollständiges finales Release.

## Voraussetzungen

- Git
- Node.js 24 und npm (für die lokale Entwicklung)
- Docker Desktop oder Docker Engine mit Docker Compose v2 und Unterstützung von `--wait`
- Laufende Docker-Umgebung
- Internetzugang für den Repository-Checkout, npm-Abhängigkeiten und Docker-Images
- Freie lokale Ports für Applikation, Jenkins und smtp4dev

Die vorgesehene Node.js-Hauptversion ist in `.nvmrc` hinterlegt. Die installierten Versionen lassen sich wie folgt überprüfen:

```bash
node --version
npm --version
git --version
docker version
docker compose version
```

## Entwicklungsumgebung einrichten (K6, K10)

Repository klonen und in das Projektverzeichnis wechseln:

```bash
git clone https://github.com/Lardomir/Postiliste.git
cd Postiliste
```

Bei Bedarf eine lokale `.env` anhand von `.env.example` erstellen. Unter Windows CMD:

```cmd
copy .env.example .env
```

Eine bereits vorhandene `.env` nicht überschreiben. Die Werte können für die eigene Umgebung angepasst werden. Weitere Informationen stehen im Abschnitt «Konfiguration».

Die vollständige Entwicklungs- und CI-Umgebung wird mit folgendem Kommando eingerichtet:

```bash
npm run dev:setup
```

Das Kommando führt automatisch folgende Schritte aus:

1. Installation der npm-Abhängigkeiten anhand der `package-lock.json` mit `npm ci`.
2. Einrichtung der Git-Hooks mit Husky über das npm-Prepare-Script.
3. Ausführung von ESLint, Prettier und Jest inklusive Integrationstests.
4. Erstellung der Docker-Images für die Applikation und Jenkins sowie Bezug der weiteren Images.
5. Start der Container für Postiliste, PostgreSQL, smtp4dev und Jenkins.
6. Einrichtung des Jenkins-Jobs mittels Jenkins Configuration as Code (JCasC).
7. Warten auf die Healthchecks beziehungsweise den laufenden Zustand der Container.

Schlägt ein Schritt fehl, wird das Setup abgebrochen. Nach der Fehlerbehebung kann das Kommando erneut ausgeführt werden. Für authentifizierte GitHub-Checkouts muss zusätzlich ein Jenkins-Credential eingerichtet werden. Bei einer neuen Jenkins-Instanz ist gegebenenfalls ein erster manueller Build nötig, damit der SCM-Polling-Trigger registriert wird.

### Verfügbare Dienste

| Dienst                       | Adresse                                |
| ---------------------------- | -------------------------------------- |
| Postiliste (Demo-Startseite) | <http://localhost:3000>                |
| Einkaufslisten               | <http://localhost:3000/shopping-lists> |
| Jenkins                      | <http://localhost:8080>                |
| smtp4dev                     | <http://localhost:8025>                |
| PostgreSQL                   | `db:5432` (intern im Docker-Netzwerk)  |

Die Adressen gelten für die Standardkonfiguration. Die veröffentlichten Ports können in der lokalen `.env` angepasst werden.

```bash
docker compose ps
```

### Applikation lokal starten

Für die Entwicklung ohne Docker stehen eine lokale SQLite-Datenbank und die ursprüngliche Chinook-Demo zur Verfügung. Ohne gesetzte `DATABASE_URL` werden Einkaufslisten in `chinook.db` gespeichert. Ein bereits laufender Docker-App-Container auf Port 3000 muss vorher gestoppt werden.

```bash
npm ci
npm start
```

Für einen automatischen Neustart bei Änderungen des Quellcodes:

```bash
npm run serve
```

Die Einkaufslisten-Seite ist unter <http://localhost:3000/shopping-lists> erreichbar. Node.js übernimmt die lokale `.env` in dieser Startvariante nicht automatisch; die `.env` wird standardmässig von Docker Compose ausgewertet.

### Umgebung beenden

```bash
npm run docker:down
```

Die Container werden entfernt, die benannten Docker-Volumes bleiben erhalten.

## Setup für Tester (K10)

Für einen manuellen Test der containerisierten Applikation werden Git, Docker und Docker Compose benötigt. Eine lokale Node.js-Installation ist hierfür nicht notwendig.

```bash
git clone https://github.com/Lardomir/Postiliste.git
cd Postiliste
docker compose up -d --build --wait app db smtp4dev
docker compose ps
```

Bei bereits vorhandener lokaler Konfiguration müssen die Ports und die Datenbank-Zugangsdaten zur bestehenden Umgebung passen. Jenkins muss für diesen manuellen Produkttest nicht gestartet werden.

### Kurzanleitung und manueller Funktionstest

1. <http://localhost:3000/shopping-lists> im Browser öffnen.
2. Einen Titel eingeben, beispielsweise `Wocheneinkauf`.
3. Optional eine Beschreibung eingeben, beispielsweise `Milch und Brot`.
4. Auf «Einkaufsliste erstellen» klicken.
5. Überprüfen, dass die neue Einkaufsliste in der Übersicht erscheint.
6. Die Seite neu laden und überprüfen, dass die Liste weiterhin vorhanden ist.

Der Titel ist ein Pflichtfeld und darf maximal 100 Zeichen enthalten. Die optionale Beschreibung darf maximal 500 Zeichen enthalten. Führende und abschliessende Leerzeichen werden im Backend entfernt. Ungültige Eingaben werden abgelehnt.

Für den Persistenztest können die Container mit `docker compose down` entfernt und mit `docker compose up -d --wait app db smtp4dev` neu erstellt werden. Die vorher erstellte Einkaufsliste muss weiterhin angezeigt werden.

### Automatisierte Tests für Tester

Die automatisierten Tests lassen sich unabhängig von einer lokalen Node.js-Installation in einem Test-Image ausführen:

```bash
docker build --target test -t postiliste:test -f docker/webapp/Dockerfile .
docker run --rm postiliste:test
```

Die Tests verwenden eine isolierte SQLite-In-Memory-Datenbank. Die produktiven PostgreSQL-Daten werden nicht verändert.

Die Testumgebung kann anschliessend mit `docker compose down` beendet werden.

## Verfügbare npm-Kommandos

| Kommando                 | Beschreibung / Verwendung                                                                                          |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| `npm install`            | Installiert Abhängigkeiten und aktualisiert bei Bedarf die Lock-Datei. Für Änderungen an Abhängigkeiten verwenden. |
| `npm ci`                 | Reproduzierbare Neuinstallation anhand der Lock-Datei. Nach dem Klonen und in CI verwenden.                        |
| `npm start`              | Startet die Applikation lokal.                                                                                     |
| `npm run serve`          | Startet die Applikation mit Nodemon für die lokale Entwicklung.                                                    |
| `npm test`               | Führt alle Jest-Tests aus.                                                                                         |
| `npm test -- --coverage` | Führt die Tests aus und erstellt einen Coverage-Report.                                                            |
| `npm run lint`           | Prüft den Quellcode mit ESLint.                                                                                    |
| `npm run format`         | Formatiert unterstützte Projektdateien mit Prettier.                                                               |
| `npm run format:check`   | Überprüft die Formatierung ohne Änderungen.                                                                        |
| `npm run quality`        | Führt Linting, Formatierungsprüfung und Tests aus.                                                                 |
| `npm run prepare`        | Richtet Husky ein; wird auch automatisch bei npm-Installationen ausgeführt.                                        |
| `npm run docker:up`      | Erstellt Images, startet Container und wartet auf deren Bereitschaft.                                              |
| `npm run docker:down`    | Stoppt und entfernt die Compose-Container.                                                                         |
| `npm run docker:logs`    | Zeigt die Logs der Compose-Dienste fortlaufend an.                                                                 |
| `npm run dev:setup`      | Richtet die vollständige Entwicklungs- und CI-Umgebung ein.                                                        |
| `npm run db:migrate`     | Führt ausstehende PostgreSQL-Migrationen aus; benötigt `DATABASE_URL`.                                             |

### Abhängigkeitsverwaltung (K7)

Die direkten Abhängigkeiten sind in `package.json` dokumentiert, die aufgelösten Versionen in `package-lock.json`. Beide Dateien werden versioniert. Zu den Produktionsabhängigkeiten gehören ExpressJS, Nunjucks, `sqlite3` und `pg`. ESLint, Prettier, Jest, Supertest, Nodemon und Husky gehören zu den Entwicklungsabhängigkeiten.

Neue Produktionsabhängigkeiten werden mit `npm install <paketname>` installiert, Entwicklungsabhängigkeiten mit `npm install --save-dev <paketname>`. Anschliessend werden `package.json` und `package-lock.json` gemeinsam überprüft und bei Änderungen eingecheckt. CI verwendet `npm ci`, damit eine nicht synchronisierte Lock-Datei zu einem Fehler führt, statt stillschweigend geändert zu werden.

## Codequalität und Quality Gate (K4)

```bash
npm run quality
```

Das Quality Gate führt nacheinander ESLint, die Prettier-Formatierungsprüfung und Jest aus. Die Kommandos sind mit `&&` verknüpft. Schlägt eine Prüfung fehl, werden die nachfolgenden Prüfungen nicht ausgeführt und das Kommando endet mit einem Fehler.

### ESLint und Prettier

ESLint analysiert JavaScript statisch und erkennt mögliche Fehler sowie Verstösse gegen konfigurierte Regeln. Prettier sorgt für eine einheitliche Formatierung.

| Datei                   | Aufgabe                                           |
| ----------------------- | ------------------------------------------------- |
| `eslint.config.mjs`     | ESLint-Regeln und Konfiguration                   |
| `.prettierrc`           | Formatierungsregeln, unter anderem LF-Zeilenenden |
| `.prettierignore`       | Ausnahmen von der Formatierung                    |
| `.vscode/settings.json` | Projekteinstellungen für die IDE                  |

Die empfohlenen VS-Code-Erweiterungen sind ESLint und Prettier. Die Projekteinstellungen unterstützen die Formatierung beziehungsweise ESLint-Korrekturen in der IDE. Beide Werkzeuge können auch unabhängig von der IDE über npm ausgeführt werden.

```bash
npm run lint
npm run format
npm run format:check
```

### Husky und Pre-Commit-Hook

Husky wird durch das Prepare-Script bei der Installation der npm-Abhängigkeiten eingerichtet. `.husky/pre-commit` führt vor normalen Git-Commits `npm run quality` aus. Bei einem Fehler wird der Commit abgebrochen. Nach der Korrektur muss der Commit erneut ausgeführt werden.

In CI und im Produktionsimage werden lokale Git-Hooks nicht benötigt. Die Jenkins-Pipeline führt die Qualitätsprüfungen selbst aus und setzt `CI=true` sowie `HUSKY=0`.

## Automatisierte Tests (K5)

Die Tests befinden sich in `tests/` und werden mit Jest ausgeführt.

```bash
npm test
```

### Unit-Tests

Die Dateien `tests/validation.test.js`, `tests/encode_html.test.js` und `tests/hello.test.js` enthalten Unit- beziehungsweise einfache Basistests. `validation.js` stellt die Funktionen `validateText()`, `validateShoppingList()` und `validateProduct()` zur Verfügung.

Konstruktive Tests überprüfen gültige Eingaben, beispielsweise eine Einkaufsliste mit gültigem Titel oder ein Produkt mit gültigem Namen. Destruktive Tests überprüfen, ob ungültige Eingaben wie fehlende Titel, falsche Datentypen oder zu lange Texte korrekt abgelehnt werden.

Grenzwerttests überprüfen die Grenzen der zulässigen Eingabebereiche:

| Eingabe             | Ungültig                    | Gültig            |
| ------------------- | --------------------------- | ----------------- |
| Einkaufslistentitel | 0 oder mehr als 100 Zeichen | 1 bis 100 Zeichen |
| Beschreibung        | Mehr als 500 Zeichen        | 0 bis 500 Zeichen |

Die Tests überprüfen unter anderem Titel mit 0, 1, 99, 100 und 101 Zeichen sowie Beschreibungen mit 499, 500 und 501 Zeichen. Ein destruktiver Test ist erfolgreich, wenn der erwartete Fehler tatsächlich auftritt.

### Testabdeckung

```bash
npm test -- --coverage
npm test -- --coverage --collectCoverageFrom=validation.js
```

Jest misst die ausgeführten Anweisungen (Statements), Entscheidungspfade (Branches), Funktionen und Codezeilen (Lines). Nicht ausgeführte Codezeilen werden im Report angezeigt. Der HTML-Report kann nach der Ausführung unter `coverage/lcov-report/index.html` geöffnet werden. Eine hohe Testabdeckung allein garantiert keine Fehlerfreiheit.

### Integrationstests und Test-Datenbank

`tests/shopping-lists.integration.test.js` testet das Zusammenspiel von HTTP-Routen, Validierung, Datenbank und HTML-Ausgabe mit Jest und Supertest. Es wird eine echte SQLite-Datenbank verwendet, ohne Datenbank-Mocks.

Der konstruktive Test sendet Formulardaten mittels HTTP POST an `/shopping-lists`, prüft die Weiterleitung, liest die gespeicherten Daten direkt mit SQL aus und überprüft anschliessend die Ausgabe der HTTP-GET-Anfrage. Der destruktive Test sendet einen leeren Titel, erwartet HTTP 400 und überprüft, dass keine Daten gespeichert wurden.

Vor jedem Test erstellt `beforeEach` eine isolierte Datenbank mit `new sqlite3.Database(":memory:")`. `initializeDatabase(db)` erstellt das Schema und `createApp(db)` richtet die Express-Applikation ein. Nach dem Test schliesst `afterEach` die Datenbank. Dadurch gehen die Testdaten verloren und die Tests bleiben voneinander isoliert.

```bash
npm test -- --runTestsByPath tests/shopping-lists.integration.test.js
```

Die automatisierten Integrationstests überprüfen zurzeit den SQLite-Codepfad. Der PostgreSQL-Codepfad wird zusätzlich manuell über die containerisierte Applikation, SQL-Abfragen, Migrationstests und den Persistenztest überprüft. Die Test-Suite verwendet keine produktive PostgreSQL-Datenbank.

## Docker-Produktionsumgebung (K9)

### Image erstellen

```bash
docker build --target runtime -t postiliste:latest -f docker/webapp/Dockerfile .
```

Das Produktionsimage enthält Node.js, Produktionsabhängigkeiten, Applikationscode, Templates, die SQLite-Demo-Datenbank und SQL-Migrationen. Die Applikation läuft als Benutzer `node` statt `root`. Für den Applikationscode sind keine Bind-Mounts erforderlich.

Der mehrstufige Dockerfile enthält folgende Build-Stages:

| Stage        | Zweck                                                                        |
| ------------ | ---------------------------------------------------------------------------- |
| `production` | Gemeinsame Basis mit Produktionsabhängigkeiten und Applikation               |
| `test`       | Erweitert die Produktionsbasis um Entwicklungsabhängigkeiten und Testdateien |
| `runtime`    | Finale Produktionsvariante ohne Jest und andere Entwicklungsabhängigkeiten   |

Das Test-Image ist eine aus der Produktionsbasis abgeleitete Variante, nicht das unveränderte Runtime-Image.

### Empfohlener Betrieb mit PostgreSQL

```bash
docker compose up -d --build --wait app db smtp4dev
```

Die Applikation wartet auf die Bereitschaft der PostgreSQL-Datenbank. Healthchecks überprüfen die Datenbank und die Einkaufslisten-Seite. Bei smtp4dev wird auf den laufenden Zustand gewartet. Jenkins kann separat gestartet werden oder zusammen mit allen Diensten über `npm run docker:up`.

### Eigenständiger Container mit SQLite

Das Image kann auch ohne externe Datenbank gestartet werden. In dieser Variante wird SQLite verwendet. Zuerst muss Port 3000 frei sein.

```bash
docker run -d --name postiliste -p 127.0.0.1:3000:3000 postiliste:latest
```

Logs anzeigen und Container entfernen:

```bash
docker logs postiliste
docker stop postiliste
docker rm postiliste
```

Änderungen an der eingebetteten SQLite-Datenbank sind ohne zusätzliches externes Volume nicht über das Entfernen und Neuerstellen des Containers hinaus persistent. Für persistente Einkaufslisten wird der Betrieb mit PostgreSQL und Docker Compose empfohlen.

## Docker Compose und Konfiguration

Die Datei `docker-compose.yaml` beschreibt die vier Dienste `app`, `db`, `jenkins` und `smtp4dev`, ihre Images, Umgebungsvariablen, Ports, Abhängigkeiten, Healthchecks und persistenten Volumes.

### Konfigurationsvariablen

Die Vorlage `.env.example` enthält die Standardwerte für die lokale Compose-Umgebung. Eine eigene `.env` kann diese Werte überschreiben. Sie ist in `.gitignore` ausgeschlossen und darf nicht eingecheckt werden.

| Variable                 | Standardwert / Herkunft                        | Zweck                                                          |
| ------------------------ | ---------------------------------------------- | -------------------------------------------------------------- |
| `APP_PORT`               | `3000`                                         | Veröffentlichter HTTP-Port                                     |
| `APP_IMAGE`              | `postiliste:latest`                            | Auswahl des Applikationsimages                                 |
| `POSTGRES_DB`            | `postiliste`                                   | PostgreSQL-Datenbankname                                       |
| `POSTGRES_USER`          | `postiliste`                                   | PostgreSQL-Benutzer                                            |
| `POSTGRES_PASSWORD`      | Siehe `.env.example`                           | PostgreSQL-Passwort                                            |
| `DATABASE_URL`           | Von Compose aus den PostgreSQL-Werten gebildet | Verbindungs-URL für die Applikation und Migrationen            |
| `SMTP_WEB_PORT`          | `8025`                                         | Veröffentlichter Port der smtp4dev-Weboberfläche               |
| `SMTP_HOST`              | `smtp4dev`                                     | Interner SMTP-Hostname, für geplante Benachrichtigungen        |
| `SMTP_PORT`              | `25`                                           | Interner SMTP-Port, für geplante Benachrichtigungen            |
| `JENKINS_PORT`           | `8080`                                         | Veröffentlichter Jenkins-Port                                  |
| `JENKINS_ADMIN_PASSWORD` | Siehe `.env.example`                           | Passwort für den lokalen Jenkins-Administrator                 |
| `DOCKER_SOCKET_GID`      | `0`                                            | Zusätzliche Gruppe für den Docker-Socket-Zugriff               |
| `COMPOSE_PROJECT_NAME`   | Von Compose ermittelt oder explizit festgelegt | Identifiziert Container, Netzwerk und Volumes der Zielumgebung |
| `NODE_ENV`               | `production` im App-Container                  | Node.js-Laufzeitmodus                                          |

`DATABASE_URL` wird im App-Container durch Compose gesetzt. Für eine direkte Verbindung ausserhalb von Compose muss diese Variable separat gesetzt werden und der Datenbankserver erreichbar sein. Der PostgreSQL-Port wird standardmässig nicht auf dem Host veröffentlicht. Sonderzeichen in Zugangsdaten müssen beim Aufbau einer Verbindungs-URL korrekt URL-kodiert werden; die derzeitige Compose-Konfiguration setzt die Werte direkt in die URL ein.

Die Standardpasswörter sind nur für eine vertrauenswürdige lokale Umgebung gedacht. Keine tatsächlichen Passwörter, Access Tokens oder anderen Geheimnisse ins Git-Repository übernehmen. Bei einem bereits initialisierten PostgreSQL-Volume ändert eine Anpassung von `POSTGRES_PASSWORD` nicht automatisch das bestehende Datenbankpasswort.

Die veröffentlichten Ports der Applikation, von Jenkins und smtp4dev sind standardmässig auf `127.0.0.1` beschränkt. Der aktuelle Stand ist nicht für einen öffentlich erreichbaren Produktionsbetrieb vorgesehen.

### Persistente Volumes

| Volume          | Verwendung                                            |
| --------------- | ----------------------------------------------------- |
| `postgres_data` | PostgreSQL-Daten und Schema-Migrationshistorie        |
| `jenkins_data`  | Jenkins-Konfiguration, Credentials und Build-Historie |
| `smtp4dev_data` | Laufzeitdaten von smtp4dev                            |

`docker compose down` entfernt die Container, aber nicht die benannten Volumes. `docker compose down -v` entfernt zusätzlich die Volumes und löscht deren Daten. Für einen normalen Neustart oder ein Deployment darf `-v` nicht verwendet werden.

### Status und Logs

```bash
docker compose config --quiet
docker compose ps
docker compose logs --tail 50 app
docker compose logs --tail 50 db
docker compose logs --tail 50 jenkins
```

`docker compose config --quiet` prüft die Konfiguration, ohne Zugangsdaten auszugeben. Vollständige Konfigurationsausgaben können sensible Werte enthalten und sollen nicht öffentlich geteilt werden.

## Continuous Integration und Deployment mit Jenkins (K8, K9, K10)

### CI-Umgebung einrichten

Die Jenkins-Konfiguration ist Bestandteil des Repositorys:

- `docker/jenkins/Dockerfile` erstellt das Jenkins-Image mit Java, Node.js, npm, Docker CLI, Buildx, Compose und den benötigten Jenkins-Plugins.
- `docker/jenkins/jenkins.yaml` konfiguriert den lokalen Administrator und den Job `Postiliste-CI` mittels Jenkins Configuration as Code.
- `Jenkinsfile` beschreibt den Ablauf der Pipeline.

Die komplette Umgebung kann mit `npm run dev:setup` beziehungsweise `npm run docker:up` gestartet werden. Wenn nur Jenkins eingerichtet oder aktualisiert werden soll:

```bash
docker compose up -d --build --wait jenkins
```

Jenkins ist unter <http://localhost:8080> erreichbar. Die Anmeldung erfolgt mit dem Benutzer `admin` und dem lokal konfigurierten `JENKINS_ADMIN_PASSWORD`. Ohne eigene Konfiguration gilt der Standardwert aus `.env.example`.

Der Job `Postiliste-CI` wird automatisch angelegt und überwacht standardmässig den Branch `main`. Für einen neuen Job gegebenenfalls einmalig **Build Now** ausführen, um den Trigger zu registrieren.

### Authentifizierter GitHub-Checkout

Der öffentliche Repository-Checkout ist grundsätzlich ohne Token möglich. Für den authentifizierten Checkout wird ein GitHub Personal Access Token mit Leserechten für dieses Repository verwendet.

1. In GitHub einen Fine-grained Personal Access Token für das Repository `Lardomir/Postiliste` erstellen. Für den Checkout genügen Leserechte auf Repository-Inhalte und Metadaten.
2. In Jenkins **Manage Jenkins > Credentials > System > Global credentials > Add Credentials** öffnen.
3. Als Typ **Username with password** auswählen.
4. Den eigenen GitHub-Benutzernamen als Username und den Token als Password hinterlegen.
5. Als ID `github-postiliste` eintragen und das Credential speichern.
6. Unter `Postiliste-CI > Configure` im SCM-Abschnitt den Credential-Eintrag auswählen. Repository-URL: `https://github.com/Lardomir/Postiliste.git`; Branch: `*/main`; Script Path: `Jenkinsfile`.
7. Konfiguration speichern und einen Build starten. Im Console Output muss die Verwendung des Credentials ersichtlich sein.

Der Token darf weder in Git noch in Screenshots oder Logs veröffentlicht werden. Credentials werden im Jenkins-Volume gespeichert. Die aktuelle JCasC-Datei hinterlegt die Credential-ID nicht automatisch im Job. Nach einer Neuerstellung oder erneuten JCasC-Konfiguration deshalb prüfen, ob das Credential noch ausgewählt ist, und es bei Bedarf erneut auswählen.

### Docker-Zugriff für Jenkins

Jenkins kommuniziert über den eingebundenen Docker-Socket `/var/run/docker.sock` mit der Docker Engine. Dadurch kann die Pipeline Images bauen und Container starten.

```bash
docker compose exec jenkins docker version
docker compose exec jenkins docker ps
docker compose exec jenkins docker compose version
docker compose exec jenkins printenv COMPOSE_PROJECT_NAME
```

Der Projektname in Jenkins muss mit dem Namen der auf dem Host gestarteten Compose-Umgebung übereinstimmen. Bei einer abweichenden oder leeren Einstellung den tatsächlichen Projektnamen in der lokalen `.env` als `COMPOSE_PROJECT_NAME` festlegen und Jenkins im selben Projekt neu erstellen. Einen Projektnamen einer bereits bestehenden Umgebung nicht unüberlegt ändern, da Compose damit auch andere Volumes und Container auswählen kann.

Bei fehlenden Berechtigungen kann die Gruppen-ID des Docker-Sockets abgefragt werden:

```cmd
docker compose exec -u root jenkins stat -c "%g" /var/run/docker.sock
```

Die ermittelte ID gegebenenfalls als `DOCKER_SOCKET_GID` in der lokalen `.env` eintragen und Jenkins mit `docker compose up -d --wait jenkins` neu erstellen.

**Sicherheit:** Der Zugriff auf den Docker-Socket gewährt weitreichende Kontrolle über den Docker-Host. Deshalb ist diese Jenkins-Installation nur für eine vertrauenswürdige lokale Umgebung vorgesehen. Nur vertrauenswürdigen, überprüften Code ausführen und Jenkins nicht öffentlich zugänglich machen.

### Automatischer Pipeline-Start

Im `Jenkinsfile` ist der folgende Trigger definiert:

```groovy
triggers {
    pollSCM('H/5 * * * *')
}
```

Jenkins prüft das Repository ungefähr alle fünf Minuten auf Änderungen am überwachten Remote-Branch. Bei einer neuen Revision wird ein Build gestartet. Bereits gebaute Revisionen lösen keinen zusätzlichen Build aus. Jenkins muss hierfür laufen und der Trigger muss registriert sein.

Ein lokaler Commit allein genügt nicht. Die Änderung muss in den überwachten Remote-Branch gepusht beziehungsweise gemergt werden. Alternativ kann der Job über **Build Now** manuell ausgeführt werden.

Der Git Polling Log ist im Jenkins-Job unter **Git Polling Log** beziehungsweise unter <http://localhost:8080/job/Postiliste-CI/scmPollLog/> erreichbar. Dort sind Remote-Revisionen, Credential-Verwendung und die Entscheidung über einen neuen Build ersichtlich.

### Pipeline-Stages und Automations-Job

| Stage                | Aufgabe                                                                                                                               |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| Checkout             | Bereinigt den Workspace, lädt den Quellcode aus GitHub und ermittelt den Branch.                                                      |
| Install dependencies | Prüft die Node.js- und npm-Version und installiert die Abhängigkeiten mit `npm ci`.                                                   |
| Quality Gate         | Führt ESLint, Prettier und die Jest-Tests aus.                                                                                        |
| Build Docker Image   | Erstellt das Runtime-Image `postiliste:ci-<BUILD_NUMBER>`.                                                                            |
| Build Test Image     | Erstellt das Test-Image `postiliste:test-<BUILD_NUMBER>` aus der Produktionsbasis.                                                    |
| Container Tests      | Führt die Unit- und Integrationstests innerhalb eines Containers des Test-Images aus.                                                 |
| Deploy               | Startet oder aktualisiert die App, PostgreSQL und smtp4dev mit Docker Compose. Nur bei Checkout von `origin/main`.                    |
| Verify Deployment    | Prüft den Image-Tag des laufenden App-Containers und die Erreichbarkeit der Einkaufslisten-Seite. Nur bei Checkout von `origin/main`. |

Die Stages werden nacheinander ausgeführt. Bei einem Fehler werden die nachfolgenden regulären Stages nicht ausgeführt und der Build schlägt fehl. Feature-Branches können getestet werden; die Deployment-Stages werden bei einem anderen Branch als `origin/main` übersprungen. Bei erfolgreichen Prüfungen wird der Build mit `SUCCESS` abgeschlossen.

Die vollständigen Ausgaben und Ergebnisse sind in der Build-Historie und im **Console Output** sichtbar. Es werden maximal 20 Builds in Jenkins aufbewahrt. Docker-Images werden durch diese Build-Historienbegrenzung nicht automatisch gelöscht.

### Automatisches Deployment (K9)

Die Pipeline ist so konfiguriert, dass ein erfolgreicher Build von `main` automatisch deployt wird. Die Variable `BUILD_NUMBER` von Jenkins dient zur Kennzeichnung der erstellten Images.

Im Deployment wird das zuvor erstellte Runtime-Image über `APP_IMAGE` ausgewählt. Docker Compose startet beziehungsweise ersetzt die benötigten Container mit `--no-build` und wartet mit `--wait` auf deren Bereitschaft. Jenkins selbst wird während dieses Schrittes nicht ersetzt. Die Compose-Konfiguration und der Projektname sorgen dafür, dass die vorhandene Datenbank und deren Volume weiterverwendet werden.

Beim Start der neuen App werden ausstehende SQL-Migrationen automatisch ausgeführt. Danach wird die PostgreSQL-Verbindung eingerichtet. Der Healthcheck überprüft die Route `/shopping-lists`.

In der Stage `Verify Deployment` prüft Jenkins den tatsächlich gestarteten Image-Tag mittels `docker inspect` und sendet innerhalb des App-Containers eine HTTP-Anfrage an die Einkaufslisten-Seite. Nach erfolgreicher Verifikation wird dasselbe Image zusätzlich als `postiliste:latest` getaggt.

Zur Kontrolle nach einem Deployment:

```bash
docker compose ps
docker compose images
docker compose logs --tail 30 app
```

Im Browser muss die Einkaufslisten-Seite erreichbar sein; zuvor erstellte Einkaufslisten müssen weiterhin vorhanden sein. Der Console Output muss die ausgeführten Deployment-Stages und den erfolgreichen Abschluss zeigen. Ein grüner Build eines Feature-Branches allein ist kein Nachweis für ein ausgeführtes Deployment.

Ein automatisches Rollback auf ein früheres App-Image ist nicht implementiert. Bei einem Deployment-Fehler muss die Ursache untersucht werden. Ein früheres Image kann bei kompatiblem Datenbankschema manuell ausgewählt werden; bereits erfolgreich ausgeführte Datenbank-Migrationen werden dadurch nicht rückgängig gemacht.

## PostgreSQL-Datenbank und Datenpersistenz (K9)

Innerhalb von Docker Compose verwendet die Applikation für Einkaufslisten PostgreSQL über die Node.js-Bibliothek `pg`. Die Datenbank läuft in einem separaten Container und speichert ihre Daten im benannten Volume `postgres_data`. Die Verbindung wird über `DATABASE_URL` konfiguriert. Ein Connection Pool verwaltet die Verbindungen für die HTTP-Anfragen.

Ohne `DATABASE_URL` wird SQLite verwendet. Die Chinook-Demo-Routen `/` und `/json-demo` verwenden auch in der Compose-Umgebung weiterhin SQLite. Bestehende Daten aus `chinook.db` werden nicht automatisch nach PostgreSQL übertragen.

### Persistenz überprüfen

Eine Einkaufsliste über die Weboberfläche erstellen. Bei der Standardkonfiguration lässt sich der Inhalt der PostgreSQL-Datenbank wie folgt kontrollieren:

```bash
docker compose exec db psql -U postiliste -d postiliste -c "SELECT id, title, description FROM shopping_lists;"
```

Anschliessend die Umgebung entfernen und neu erstellen:

```bash
docker compose down
docker compose up -d --wait
```

Die SQL-Abfrage wiederholen und die Einkaufslisten-Seite im Browser öffnen. Die vorher erstellten Daten müssen weiterhin vorhanden sein. Bei abweichendem Datenbanknamen oder Benutzer müssen die Parameter entsprechend angepasst werden.

## Automatische Datenbank-Migrationen

`db/migrate.js` liest die SQL-Dateien aus `db/migrations/`, prüft deren Versionen und führt ausstehende Migrationen in aufsteigender Reihenfolge aus. Die Tabelle `schema_migrations` enthält die Namen und Ausführungszeitpunkte der bereits angewendeten Dateien.

Der Migrationslauf verwendet eine PostgreSQL-Transaktion. Ein transaktionsgebundener Advisory Lock verhindert, dass zwei Instanzen gleichzeitig das Schema aktualisieren. Bei Erfolg werden die Änderungen und die Migrationshistorie gemeinsam gespeichert (`COMMIT`). Bei einem Fehler werden die Änderungen zurückgesetzt (`ROLLBACK`) und der Applikationsstart wird abgebrochen.

| Migration                       | Inhalt                                                                                                 |
| ------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `001_initial_schema.sql`        | Relationales Schema mit Benutzern, Einkaufslisten, Zuweisungen, Produkten, Fremdschlüsseln und Indizes |
| `002_add_list_status_index.sql` | Zusätzlicher Index für den Abschlussstatus und das Fälligkeitsdatum von Einkaufslisten                 |

### Migrationen manuell ausführen

```bash
docker compose up -d --wait db
docker compose run --rm --no-deps app npm run db:migrate
```

Die bereits angewendeten Migrationen können überprüft werden:

```bash
docker compose exec db psql -U postiliste -d postiliste -c "SELECT * FROM schema_migrations ORDER BY version;"
```

Bei einem zweiten Migrationslauf werden bereits angewendete Migrationen übersprungen.

### Neue Migration erstellen und testen

Für Schemaänderungen eine neue SQL-Datei mit der nächsten fortlaufenden, gleich lang nummerierten Versionsnummer in `db/migrations/` erstellen. Bereits angewendete Dateien dürfen nicht nachträglich verändert werden. Migrationen müssen mit dem vorhandenen Datenbestand kompatibel sein oder eine ausdrücklich vorgesehene Datenüberführung enthalten.

Eine neue Migration zuerst in einer separaten Testdatenbank prüfen. Dabei eine ältere Schemaversion mit Testdaten vorbereiten, die neue Migration ausführen und kontrollieren, dass die vorhandenen Datensätze erhalten bleiben. Ein absichtlich fehlerhafter Migrationslauf in der Testdatenbank muss die Änderungen zurücksetzen und den Start abbrechen. Niemals eine fehlerhafte Probe-Migration gegen produktive Daten ausführen.

## Software-Architektur (K10)

### Systemübersicht

Die Applikation verwendet eine Client-Server-Architektur. Der Browser kommuniziert über HTTP mit Express. Das Backend verarbeitet die Anfragen, validiert die Daten, greift auf die Datenbank zu und generiert mit Nunjucks HTML. Docker Compose stellt die zusammengehörenden Dienste und deren Netzwerk bereit.

```mermaid
flowchart TD
    Browser[Webbrowser] <-->|HTTP Port 3000| App[Node.js / ExpressJS]
    App --> Templates[Nunjucks HTML Templates]
    App --> Validation[Backend-Validierung]
    App <-->|SQL via pg| DB[PostgreSQL Port 5432]
    App --> SQLite[SQLite Demo und lokale Entwicklung]
    DB --> Volume[postgres_data]
    App -.->|Geplant: SMTP Port 25| Mail[smtp4dev]
    GitHub[GitHub Repository] -->|Git Checkout und SCM Polling| Jenkins[Jenkins CI/CD]
    Jenkins -->|Docker CLI und Socket| Docker[Docker Engine]
    Docker -->|Build und Deployment| App
```

Die gestrichelte Verbindung zu smtp4dev kennzeichnet die noch nicht implementierte Benachrichtigungsfunktion.

### Komponenten und Kommunikation

| Komponente                | Aufgabe und Kommunikation                                                           |
| ------------------------- | ----------------------------------------------------------------------------------- |
| Webbrowser                | Sendet HTTP-Anfragen und stellt die HTML-Antworten dar.                             |
| Node.js und ExpressJS     | Backend-Laufzeitumgebung, HTTP-Routing und Verarbeitung von Formulardaten.          |
| Nunjucks                  | Rendert HTML-Templates auf dem Server.                                              |
| `validation.js`           | Wiederverwendbare Validierung der Eingaben.                                         |
| PostgreSQL und `pg`       | Persistente relationale Datenhaltung; SQL über das interne Docker-Netzwerk.         |
| SQLite und `sqlite3`      | Lokale Datenhaltung, Chinook-Demo und isolierte Integrationstests.                  |
| Jenkins                   | Automatisiert Checkout, Qualitätsprüfungen, Tests, Image-Erstellung und Deployment. |
| GitHub                    | Git-Repository, Issues, Projektboard und Pull Requests.                             |
| Docker Engine und Compose | Verwalten Images, Container, Netzwerk, Konfiguration und Volumes.                   |
| smtp4dev                  | Lokaler SMTP-Testserver; die Applikationsanbindung ist geplant.                     |

### Ablauf beim Erstellen einer Einkaufsliste

```mermaid
sequenceDiagram
    participant B as Webbrowser
    participant A as Express
    participant V as Validierung
    participant D as PostgreSQL
    B->>A: POST /shopping-lists
    A->>V: Titel und Beschreibung prüfen
    alt Gültige Eingabe
        V-->>A: Bereinigte Werte
        A->>D: Parametrisiertes INSERT
        D-->>A: Erfolg
        A-->>B: HTTP 302 Weiterleitung
        B->>A: GET /shopping-lists
        A->>D: SELECT shopping_lists
        D-->>A: Gespeicherte Listen
        A-->>B: Gerendertes HTML
    else Ungültige Eingabe
        V-->>A: Validierungsfehler
        A-->>B: HTTP 400 und Fehlermeldung
    end
```

SQL-Parameter werden getrennt von der SQL-Anweisung an die Datenbank übergeben. Dadurch werden Benutzereingaben nicht als SQL-Code interpretiert. Datenbankfehler beim Anzeigen oder Speichern von Listen führen zu einer HTTP-500-Antwort. Der lokale SQLite-Codepfad verwendet ebenfalls parametrisierte Abfragen.

### Datenbankarchitektur

```mermaid
erDiagram
    USERS ||--o{ SHOPPING_LIST_USERS : assigned
    SHOPPING_LISTS ||--o{ SHOPPING_LIST_USERS : assignments
    USERS o|--o{ SHOPPING_LISTS : responsible
    SHOPPING_LISTS ||--o{ SHOPPING_ITEMS : contains
```

| Tabelle               | Inhalt                                                                                          |
| --------------------- | ----------------------------------------------------------------------------------------------- |
| `users`               | Benutzername, E-Mail, Passwort-Hash, Rolle und Erstellungszeitpunkt                             |
| `shopping_lists`      | Titel, Beschreibung, optionales Fälligkeitsdatum, verantwortlicher Benutzer und Abschlussstatus |
| `shopping_list_users` | Zuordnung zwischen Benutzern und Einkaufslisten                                                 |
| `shopping_items`      | Produkte, Beschreibung, optionale Mengenangabe und Einkaufsstatus                               |
| `schema_migrations`   | Bereits ausgeführte Schema-Migrationen                                                          |

Eine Einkaufsliste kann mehrere Produkte enthalten. Jedes Produkt ist genau einer Liste zugeordnet. Die Zwischentabelle `shopping_list_users` bildet eine Many-to-Many-Beziehung ab. Ihr zusammengesetzter Primärschlüssel verhindert doppelte Zuweisungen. Die Liste kann einen verantwortlichen Benutzer referenzieren; dieses Feld ist zurzeit optional, da die Benutzerverwaltung noch fehlt.

Primärschlüssel, Fremdschlüssel, NOT-NULL- und CHECK-Constraints sichern die Datenintegrität. Bei der Löschung einer Liste werden abhängige Produkte und Zuweisungen automatisch entfernt. Wird ein verantwortlicher Benutzer gelöscht, wird die entsprechende Referenz auf NULL gesetzt. Indizes unterstützen Abfragen nach Beziehungen und Listenstatus.

### Authentifizierung und Autorisierung (geplant)

Die Datenbank enthält die Rollen `ADMIN` und `USER` sowie ein Feld für den Passwort-Hash. Vorgesehen ist, dass sich Benutzer anmelden, Passwörter nur als sichere Hashes gespeichert werden und die Rolle sowie die Zuweisungen bei geschützten Anfragen geprüft werden.

Administratoren sollen die Benutzerverwaltung und alle Einkaufslisten verwalten können. Normale Benutzer sollen nur auf zugewiesene beziehungsweise verantwortete Einkaufslisten zugreifen können. Die Sitzungsverwaltung, Passwortprüfung und serverseitige Zugriffskontrolle sind noch nicht implementiert. Die aktuelle Einkaufslisten-Seite ist nicht durch eine Anmeldung geschützt und darf nicht öffentlich betrieben werden.

### E-Mail-Benachrichtigungen (geplant)

Der Compose-Dienst smtp4dev stellt einen SMTP-Testserver unter `smtp4dev:25` und eine lokale Weboberfläche unter <http://localhost:8025> bereit. Geplant ist die Versendung von Benachrichtigungen bei neuen Zuweisungen und relevanten Änderungen von Einkaufslisten. Die Applikation erhält bereits die Umgebungsvariablen `SMTP_HOST` und `SMTP_PORT`. Die eigentliche Versandlogik ist noch nicht implementiert.

### Projektstruktur

| Pfad                                | Inhalt                                                               |
| ----------------------------------- | -------------------------------------------------------------------- |
| `server.js`                         | Express-Applikation, Routen, Datenbankinitialisierung und Startlogik |
| `validation.js`                     | Backend-Validierung                                                  |
| `library.js`                        | Hilfsfunktionen                                                      |
| `views/`                            | Nunjucks-HTML-Templates                                              |
| `chinook.db`                        | SQLite-Demo-Datenbank und lokale Datenhaltung                        |
| `db/migrate.js`                     | PostgreSQL-Migrationsmechanismus                                     |
| `db/migrations/`                    | Versionierte SQL-Migrationen                                         |
| `tests/`                            | Unit- und Integrationstests                                          |
| `docker/webapp/Dockerfile`          | Produktions- und Test-Image                                          |
| `docker/jenkins/`                   | Jenkins-Image und JCasC-Konfiguration                                |
| `docker-compose.yaml`               | Container-Umgebung                                                   |
| `Jenkinsfile`                       | CI/CD-Pipeline                                                       |
| `package.json`, `package-lock.json` | npm-Kommandos und Abhängigkeiten                                     |
| `.env.example`                      | Vorlage der lokalen Konfiguration                                    |
| `Kompetenzen/`                      | Nachweise und Demonstrationskommandos                                |

## Git-Workflow und Projektmanagement

Die Anforderungen werden als GitHub-Issues und Teilaufgaben verwaltet. Die Issues enthalten Beschreibungen, Definition of Done, Prioritäten und Zuständigkeiten. Das Projektboard dient der Planung und der Fortschrittsübersicht.

Für Änderungen wird ein eigener Feature- oder Fix-Branch ab `main` erstellt. Commits sollen die jeweilige Issue-Nummer enthalten und nachvollziehbar beschreiben, was geändert wurde. Vor dem Push wird das Quality Gate ausgeführt. Anschliessend wird ein Pull Request erstellt, überprüft und nach `main` gemergt. Ein Issue wird erst geschlossen, wenn seine Akzeptanzkriterien erfüllt und überprüft sind.

## Release-Vorgang und Abgabe (K10, K11)

Dieser Abschnitt beschreibt den vorgesehenen Release-Prozess. Die Versionsnummer `1.0.0` ist ein Beispiel für das geplante finale Release und darf erst verwendet werden, wenn der entsprechende Stand tatsächlich bereit ist.

### Release vorbereiten

Vor einem finalen Release werden die Anforderungen, offenen Issues, Tests und Dokumentation überprüft. Der finale Pull Request wird durch ein zweites Teammitglied geprüft. Nach dem Merge nach `main` müssen das Quality Gate und die vorgesehenen CI/CD-Prüfungen erfolgreich sein. Der manuelle Funktionstest und der Persistenztest ergänzen die automatisierten Prüfungen.

```bash
git switch main
git pull origin main
npm ci
npm run quality
git status
```

Die Arbeitskopie muss sauber sein, damit das Image aus dem versionierten Quellcode gebaut wird. Die Release-Version in den Paketmetadaten bei Bedarf vor dem Taggen in einem überprüften Commit aktualisieren.

### Release versionieren

Erst wenn der Release-Stand freigegeben ist:

```bash
git tag -a v1.0.0 -m "Release v1.0.0"
git push origin v1.0.0
```

Der Git-Tag kennzeichnet den genauen Quellcode-Stand. Ein Git-Tag allein erzeugt in der aktuellen Pipeline noch kein Release-Image; der Build wird separat durchgeführt.

### Produktionsimage aus dem Release-Stand erstellen

Aus einer sauberen Arbeitskopie des Tags:

```bash
git switch --detach v1.0.0
docker build --target runtime -t postiliste:1.0.0 -f docker/webapp/Dockerfile .
docker image inspect postiliste:1.0.0
```

### Docker-Image exportieren

```bash
docker save -o postiliste-1.0.0.tar postiliste:1.0.0
```

Das TAR-Archiv enthält das Docker-Image mit Applikationscode und Produktionsabhängigkeiten. Es enthält keine laufenden PostgreSQL- oder Jenkins-Volumes. Für die Abgabe werden zusätzlich die zum Tag gehörende Compose-Konfiguration, die Konfigurationsvorlage und die Dokumentation benötigt. Das Archiv wird separat abgegeben und nicht als grosse Binärdatei in Git eingecheckt.

### Abgabe in Betrieb nehmen

Auf dem Zielsystem Docker starten, das TAR-Archiv importieren und in das Verzeichnis mit der mitgelieferten Compose-Datei wechseln:

```bash
docker load -i postiliste-1.0.0.tar
```

Bei einer frischen Umgebung eine lokale Konfiguration anhand von `.env.example` erstellen. Das importierte Image auswählen. Unter Windows CMD:

```cmd
set APP_IMAGE=postiliste:1.0.0
docker compose up -d --no-build --wait app db smtp4dev
```

Unter Linux/macOS alternativ:

```bash
APP_IMAGE=postiliste:1.0.0 docker compose up -d --no-build --wait app db smtp4dev
```

Der Datenbank- und SMTP-Dienst werden bei Bedarf aus ihren Docker-Images bezogen. Dazu ist Internetzugang nötig, sofern diese Images nicht bereits vorhanden sind. Für den Betrieb des importierten App-Images ist kein lokaler npm-Build notwendig. Die standardmässigen Adressen und der Funktionstest sind in den vorherigen Abschnitten beschrieben.

```bash
docker compose ps
docker compose logs --tail 30 app
```

Die Einkaufslisten-Seite unter <http://localhost:3000/shopping-lists> öffnen und die Inbetriebnahme durch Anlegen einer Liste überprüfen. Anschliessend die Datenpersistenz durch erneutes Erstellen der Container prüfen. Beim Stoppen die Daten-Volumes behalten:

```bash
docker compose down
```

### Aktuelle Grenzen der Abgabe

Die Anleitung beschreibt das Erstellen und Starten eines versionierten Releases. Das Erstellen des finalen Tags, die tatsächliche Abgabe, die Prüfung auf einem zweiten System und die vollständige Umsetzung der Produktanforderungen sind separate Schritte. Die aktuelle Compose-Konfiguration verwendet benannte Volumes und Umgebungsvariablen; ein externer Bind-Mount für Applikations-Laufzeitdaten ist noch nicht eingerichtet.

## Fehlerbehebung

| Problem                                                | Vorgehen                                                                                                                                                            |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm ci` meldet eine nicht synchronisierte Lock-Datei. | Abhängigkeiten auf einem eigenen Branch mit `npm install` synchronisieren, Änderungen prüfen und anschliessend `npm ci` sowie das Quality Gate ausführen.           |
| `EBADENGINE` bei npm                                   | Node.js 24 installieren beziehungsweise auswählen und die Version überprüfen.                                                                                       |
| Prettier meldet Formatierungsfehler.                   | `npm run format` ausführen, Änderungen prüfen und `npm run quality` erneut starten.                                                                                 |
| PostgreSQL meldet `password authentication failed`.    | Lokale Konfiguration und das Passwort der bereits initialisierten Datenbank überprüfen. Eine geänderte `.env` allein ändert das bestehende Datenbankpasswort nicht. |
| Migration schlägt fehl.                                | App-Logs prüfen, die fehlerhafte neue Migration korrigieren und den Start erneut versuchen. Bereits angewendete Migrationen nicht verändern.                        |
| Port ist belegt.                                       | Andere laufende Container oder Prozesse prüfen und gegebenenfalls den veröffentlichten Port in `.env` anpassen.                                                     |
| Jenkins baut nicht automatisch.                        | SCM-Polling-Log, überwachten Branch, Credential-Auswahl und ersten manuellen Build überprüfen.                                                                      |
| Jenkins kann Docker nicht verwenden.                   | Socket-Mount und `DOCKER_SOCKET_GID` überprüfen.                                                                                                                    |
| Deployment startet ein falsches Compose-Projekt.       | `COMPOSE_PROJECT_NAME` auf dem Host und in Jenkins vergleichen; vorhandene Daten-Volumes nicht löschen.                                                             |
| Deployment-Stages werden übersprungen.                 | Prüfen, ob tatsächlich `origin/main` ausgecheckt wurde. Auf Feature-Branches ist das Überspringen vorgesehen.                                                       |

## Lizenz

Das Starter-Projekt verwendet gemäss `package.json` die ISC-Lizenz.
