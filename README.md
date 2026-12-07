# Poschtilischte – M324

Eine mobile Einkaufsliste für mehrere Personen. Mit Express, Nunjucks, SQLite oder PostgreSQL und optionalen SMTP-Benachrichtigungen. Lehrprojekt; ein Teil der Umsetzung wurde mit KI-Unterstützung erstellt.

## 1. Entwicklung

Voraussetzungen: Git, Node.js 24, npm und (für Compose/Jenkins) Docker Desktop mit Linux-Containern oder Docker Engine mit Docker Compose v2.

Im Hauptverzeichnis des Repositories ausführen:

~~~sh
npm run dev-setup
~~~

Das Skript erstellt eine lokale, nicht eingecheckte .env, installiert die gesperrten Abhängigkeiten mit npm ci und startet die Compose-Umgebung. App: http://localhost:3000, Test-Postfach: http://localhost:8025. Die erzeugte .env enthält den Admin-Benutzernamen und das Initialpasswort. Die App speichert das Passwort gehasht. Änderungen des Initialpassworts in .env ändern kein bestehendes Konto.

Ohne Docker: zuerst npm run dev-setup -- --no-docker, dann npm start. Ohne DATABASE_URL bzw. Docker-PostgreSQL-Konfiguration nutzt die App SQLite. Ohne SMTP_HOST werden keine E-Mails verschickt. Die Test- und Entwicklungsdatenbank sind nicht dieselbe Datei.

| Befehl | Wann / wozu |
| --- | --- |
| npm ci | Im frischen Checkout oder in CI: exakt nach dem Lockfile installieren. |
| npm start | Anwendung ohne Watcher starten. |
| npm run serve | Während Entwicklung: Server bei Änderungen neu starten. |
| npm test | Jest-Tests ausführen; standardmässig verwendet der Integrationstest eine eigene temporäre SQLite-Datei. |
| npm run lint | ESLint prüfen. |
| npm run format | Unterstützte Quelldateien mit Prettier formatieren. Vor dem Commit. |
| npm run format:check | Formatierung prüfen, ohne Dateien zu ändern. |
| npm run check | Lint, Format und Tests gemeinsam prüfen. Vor dem PR. |
| npm run dev-setup -- --dry-run --with-jenkins | Setup-Befehle anzeigen. Ohne --dry-run führt das Skript sie aus. |

VS Code: die vorgeschlagenen ESLint- und Prettier-Erweiterungen installieren. Husky ist nach npm ci aktiv. Der Pre-Commit-Hook stoppt einen Commit, wenn Linting, Formatprüfung oder Tests fehlschlagen.

## 2. Test und Bedienung

- Lokal: npm ci, danach npm run check. Der HTTP-Integrationstest sendet ein echtes Eingabeformular; die gespeicherten Daten werden direkt in der Testdatenbank geprüft. Kein Datenbank-Mock.
- PostgreSQL-Ausführung: TEST_DATABASE_URL auf eine **separate, wegwerfbare** PostgreSQL-Testdatenbank setzen (in PowerShell: $env:TEST_DATABASE_URL = '...'). Der Testbenutzer benötigt das Recht, in dieser Testdatenbank ein Schema anzulegen. Danach npm test; die Tests erzeugen und entfernen ihr eigenes Schema. Keine produktive URL verwenden.
- Browserdemo: Als Admin einloggen, unter «Benutzer verwalten» zwei Testkonten anlegen (mindestens 12 Zeichen pro Passwort, Test-E-Mail wie einkauf@example.test). Liste mit Titel, Datum und verantwortlicher Person anlegen und einem Testkonto zuweisen.
- In der Detailansicht Artikel mit Menge hinzufügen, Einkauf abhaken und wieder öffnen, Artikel löschen und die Liste bearbeiten. In der Übersicht den Status umschalten. Mit dem zugewiesenen und einem nicht zugewiesenen Konto die unterschiedliche Sichtbarkeit prüfen; normale Nutzer haben keinen Zugriff auf die Benutzerverwaltung.
- Im smtp4dev-Postfach die Benachrichtigungen für Zuweisung und Änderung prüfen. Nur Konten mit einer gültigen E-Mail-Adresse erhalten Nachrichten. Die App sendet ohne externen SMTP-Dienst keine E-Mails.
- Persistenzdemo: Einen Eintrag speichern, docker compose restart app db ausführen, danach den Eintrag erneut öffnen. Das produktive PostgreSQL-Volume nicht mit docker compose down -v löschen.

## 3. Architektur und Konfiguration

Browser -> HTTP-Formulare / gerenderte Nunjucks-Views -> Express -> SQL-Datenbank. HTML wird escaped; geschützte Formulare verwenden sitzungsgebundene CSRF-Tokens. Express prüft Rollen und Listenzuweisungen serverseitig. Die signierte Sitzung läuft nach zwölf Stunden ab. Passwörter werden mit scrypt und individuellem Salt gespeichert.

db.js startet vor dem Webserver und wendet versionierte SQL-Migrationen an. Listen, Benutzer, Zuweisungen und Artikel liegen in verknüpften Tabellen. Die normale Compose-Umgebung verwendet PostgreSQL und ein separates Daten-Volume. Lokal oder für das Einzelimage ist SQLite vorgesehen. Express -> SMTP -> smtp4dev zeigt Testbenachrichtigungen; die E-Mail-Infrastruktur speichert keine Anwendungsdaten.

| Einstellung | Wirkung |
| --- | --- |
| PORT / APP_PORT | App-Port im Prozess bzw. veröffentlichter Host-Port von Compose. |
| DATABASE_URL | Vollständige PostgreSQL-URL; Compose baut sie aus POSTGRES_HOST/PORT/DB/USER/PASSWORD. |
| SQLITE_PATH | Speicherdatei ohne PostgreSQL; im Einzelimage /app/data/postiliste.sqlite. |
| POSTILISTE_DB_VOLUME | Optionaler Name des dauerhaften PostgreSQL-Volumes. |
| ADMIN_USERNAME / ADMIN_PASSWORD | Admin beim ersten Start; ADMIN_PASSWORD braucht 12 bis 256 Zeichen. |
| SESSION_SECRET | Mindestens 32 Zeichen, privat halten. Rotation meldet bestehende Sitzungen ab. |
| COOKIE_SECURE | Auf true setzen, wenn die App über HTTPS bereitgestellt wird. |
| SMTP_HOST / SMTP_PORT / SMTP_FROM | SMTP-Ziel und Absender. In Compose ist der Standard der lokale Mail-Catcher. |
| SMTP_UI_PORT / JENKINS_PORT / DOCKER_GID | Lokale Ports; Linux-Gruppe des Docker-Sockets für Jenkins. |

Keine echten Zugangsdaten in Issues, Logs oder Git ablegen. Es gibt aktuell keine Drittanbieter-API-Keys.

## 4. Jenkins / Automatisierung

1. npm run dev-setup -- --with-jenkins. Jenkins läuft standardmässig lokal auf Port 8080. Für die Einrichtung den Initialschlüssel im Container nachsehen: docker compose -f docker-compose.jenkins.yml exec jenkins cat /var/jenkins_home/secrets/initialAdminPassword. Jenkins nur lokal erreichbar lassen; der gemountete Docker-Socket erlaubt Host-Docker-Zugriff.
2. In Jenkins die vorgeschlagenen Pipeline-, Git- und Credentials-Binding-Plugins installieren. Ein GitHub-Credential (Benutzername und eng beschränkter Lese-Token als Passwort) im Jenkins Credentials Store anlegen. Nicht ins Repo kopieren. Pipeline-Job mit «Pipeline script from SCM» erstellen: Git, Repo-URL, Credential, Prüfbranch und Skriptpfad Jenkinsfile. Für den Nachweis zuerst m324/review auswählen.
3. Für das Demo-Deployment drei Jenkins-Secrets (Secret text) anlegen: postiliste-postgres-password, postiliste-admin-password, postiliste-session-secret. DEPLOY_BRANCH auf den eingerichteten vertrauenswürdigen Prüfbranch setzen; standardmässig wird nur main deployed.
4. Jenkins pollt das Repo ungefähr alle fünf Minuten. Pipeline: Checkout -> Testimage bauen -> Lint und Format -> Jest im Container mit temporärem PostgreSQL -> Produktionsimage -> Deployment/Healthcheck für den ausgewählten Branch.
5. Zuerst einen manuellen Lauf prüfen. Danach einen echten Commit pushen und den automatisch ausgelösten Lauf mit Commit-SHA, Stage-Ansicht und Konsolenlog festhalten. Standardports der getrennten Jenkins-Demo: App 3001, Mail 8026.

## 5. Release und Abgabe

Nach echtem Review die überprüften PRs mergen. Geschlossene Issues müssen zur tatsächlich erledigten Arbeit passen. Den geprüften Commit mit z.B. v1.0.0 taggen. Dann:

~~~sh
docker build -f docker/webapp/Dockerfile --target production -t postiliste:1.0.0 .
docker save -o postiliste-1.0.0.tar postiliste:1.0.0
docker load -i postiliste-1.0.0.tar
~~~

Die Lehrperson erhält den TAR, diese Anleitung und den Commit-/Tag-Link. Zum Nachweis des Einzelimages in einer frischen Umgebung arbeiten, kein Git-Checkout und kein Quellcode-Mount. Eine lokale .env mit ADMIN_PASSWORD und SESSION_SECRET anlegen oder die vorhandene mit geeigneten Werten verwenden. Dann:

~~~sh
docker run --rm --name postiliste-release --env-file .env -p 127.0.0.1:3000:3000 -v postiliste_release:/app/data postiliste:1.0.0
~~~

Für den K11-Bind-Mount stattdessen ein leeres, für UID 1000 beschreibbares Hostverzeichnis nach /app/data mounten. Nach Containerwechsel denselben Pfad verwenden und Daten erneut öffnen. Für den vollständigen Betrieb mit separatem PostgreSQL und smtp4dev das gelieferte Compose-File mit geeignetem .env verwenden: APP_IMAGE auf postiliste:1.0.0 setzen und docker compose up --no-build -d --wait ausführen. Die Datenbankmigrationen laufen beim App-Start.

Die aktuellen belegten Prüfergebnisse und die offenen Abnahmeschritte stehen in [M324-Nachweise](docs/M324-Nachweise.md).
