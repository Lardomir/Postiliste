# M324: Nachweise K3–K11

K1/K2 bleiben wie bewertet. Grundlage: Kompetenzraster Seiten 3–11 und Pflichtenheft. Ausgangspunkt: Default-Branch main, Starter-Commit f91796f. Die beiden älteren Experiment-Branches wurden nicht übernommen. Die neue Arbeit ist KI-unterstützt; persönliche Vorführung, Teamreview und Abgabe werden getrennt dokumentiert.

| Kompetenz | Im Review zeigen | Echter Nachweis / was noch zu tun ist |
| --- | --- | --- |
| K3 · Git (5) | Feature-Branches, Issue-Referenzen in den Commits, Merge-Historie und den Prüf-PR. | Selbst add, commit, push, pull und Konfliktauflösung demonstrieren. Teampartner prüft einen echten PR und hinterlässt sein Urteil. Erst bei erfüllter DoD einen Commit mit Closes #Nr in den Default-Branch mergen und den automatisch geschlossenen Issue-/Boardstatus zeigen. |
| K4 · Entwickler-Tools (5) | ESLint, Prettier, IDE-Integration, npm-Skripte und Husky. Issues #143/#144. | Ein ESLint-Fehler stoppte einen echten Commit im isolierten Testrepo; nach Korrektur ging der Commit durch. Zeige zusätzlich IDE-Diagnose, Formatkorrektur und Hook live. |
| K5 · Tests (5) | tests/validation.test.js und tests/lists.integration.test.js. Issues #138/#139. | Unter-/Obergrenzen; gültiges und ungültiges Formular; persistierte Daten unabhängig vom Response prüfen. Echter HTTP-Request, separate Datenbank ohne Mock. Setup im README. |
| K6 · npm-Skripte (5) | package.json, scripts/dev-setup.js und README. Issue #145. | npm-Skripte und Clean-Install ohne Docker geprüft. Compose/Jenkins-Start aus frischem Checkout vorführen, um den vollständigen automatischen Setup-Nachweis zu erbringen. |
| K7 · Abhängigkeiten (4) | package.json/Lockfile und Aufrufe von pg und nodemailer. | Installation aus dem Lockfile; zeige, welches Paket wofür installiert und genutzt wird, und unterscheide Laufzeit- von Entwicklungsabhängigkeiten. Kein separates Schein-Update für #146. |
| K8 · Jenkins (7) | docker-compose.jenkins.yml, Jenkinsfile und Jenkins-Setup. Issue #149. | Ein echter Jenkins-Lauf mit GitHub-Credential, Commit-SHA, Stages und automatisch ausgelöstem Zweitlauf fehlt noch. PostgreSQL-Test und Testcontainer in Jenkins-Logs zeigen. GitHub Actions ersetzt diesen Nachweis nicht. |
| K9 · Docker/Deployment (7) | Produktions-Dockerfile, Compose, konfigurierbare Werte, Volume und db.js. Issues #136/#137/#147/#148/#150. | Compose-Syntax geprüft. Produktionsimage, automatisches Upgrade, /health und gespeicherte Daten nach Containerwechsel live prüfen. Für das Migrationsbeispiel eine Kopie der Testdatenbank mit einer älteren Version verwenden. |
| K10 · README (5) | Entwickler-, Tester- und CI-Setup, Produktanleitung, Automation, Release und Architektur, Issues #151–#153. | Schritte aus frischem Checkout nachspielen; unbestätigte Docker-/Jenkins-Schritte nicht als durchgelaufen ausgeben. |
| K11 · Abgabe (5) | README-Abgabeabschnitt und Issue #155. | Echte Abgabe erst nach freigegebenem Review. TAR bauen, laden und ohne Quellcode-Mount starten; Bind-Mount, externen PostgreSQL-Container, Tag und abgeschlossene Issues zeigen. Kein TAR und keine tatsächliche Abgabe bestätigt. |

## Fünf-Minuten-Review

1. PR «Files changed» öffnen. Eine Datei aus einem Feature-Commit wählen und den zugehörigen Issue zeigen. Erklären, warum getrennte Branches und Review sinnvoll sind.
2. npm run check ausführen. Den Unterschied zwischen Validierungs-Unit-Test und HTTP-/Datenbankintegration zeigen.
3. Als Admin einen Testuser anlegen. Eine Liste zuweisen, einen Artikel hinzufügen und abhaken. Als zweiter Account Rechte prüfen. Mail-Catcher öffnen.
4. Jenkins Stage-Ansicht und den Commit des automatisch ausgelösten Laufs zeigen, **wenn dieser gelaufen ist**. Container neu starten und vorhandene Daten nochmals öffnen.
5. Vom freigegebenen Tag das TAR erstellen. Image in einer separaten Umgebung laden und die Anleitung ohne Quellcode-Mount ausführen.

Das Raster verlangt alle Junior-Kriterien. Für Note 6 werden 55 von 58 Punkten benötigt; optionale Punkte zählen nur, wenn die darunterliegenden Stufen erfüllt sind. Diese Prüfliste ist keine Punktegarantie.

## Geprüfte Ausführung

- Ausgehend von main: Node.js 24, npm ci, 2 Starter-Tests erfolgreich; / und /json-demo geprüft. Nur Chinook-Demo, nicht die Einkaufslisten-App.
- Review-Implementierung: 24 Jest-Tests in 2 Suites mit SQLite. Mit zusätzlicher isolierter PostgreSQL-18.1-Instanz: 28 Tests in 2 Suites. Darin: Rechte, Benutzer/Liste/Artikel, Benachrichtigungsaufruf und Update einer bestehenden Datenbank ohne Datenverlust.
- Echter Husky-Hook im isolierten Git-Repo: absichtlich ungültiger Testcode wurde abgewiesen, korrigierter Testcode wurde akzeptiert. Kein Nachweis einer persönlichen Live-Demo.
- Compose v2.40.3 akzeptierte beide Compose-Dateien mit config --quiet. Ohne Docker-Daemon wurden weder Image-Start noch Jenkins-Lauf noch TAR-Abgabe als erledigt gewertet.

## Kompakte Prüfausgabe

```text
npm run check (SQLite)
ESLint: erfolgreich; Prettier: alle Dateien entsprechen dem Code-Stil
Test Suites: 2 passed, 2 total
Tests:       24 passed, 24 total

npm test mit separater PostgreSQL 18.1-Instanz
Test Suites: 2 passed, 2 total
Tests:       28 passed, 28 total
```

Zusätzlich wurde in einem getrennten Übungs-Repo ein echter Git-Konflikt in quickstart.txt ausgelöst: Status `UU`, beide Änderungen übernommen und per Merge-Commit mit zwei Eltern gespeichert. Das ist ein nachspielbares Übungsbeispiel, kein Team-Review oder persönlicher Leistungsnachweis.

Die separate GitHub-Actions-Workflow-Datei ist für einen Docker- und TAR-Nachweis vorbereitet. Erst eine grüne Ausführung bzw. ein abrufbares Artefakt gilt als Nachweis. Jenkins muss separat laufen.
