# Übung 5 – Software- und Architekturmetriken für Codequalität und Architekturoptimierung

## Inhaltsverzeichnis

1. [Einfache Code-Metriken](#1-einfache-code-metriken)
2. [Test Coverage mit JaCoCo](#2-test-coverage-mit-jacoco)
3. [Technical Debt und Regelverletzungen](#3-technical-debt-und-regelverletzungen)
4. [Frontend-Entwicklung](#4-frontend-entwicklung)
5. [Reflexion zu Metriken und LLM-Einsatz](#5-reflexion-zu-metriken-und-llm-einsatz)

## 1. Einfache Code-Metriken

Für die Bestandsaufnahme verwendeten wir das IntelliJ-Plugin **MetricsReloaded**. Analysiert wurde das gesamte Backend-Produktivverzeichnis `backend/src/main/java/com/cityfeedback/backend`; Testklassen waren bei dieser Messung ausgeschlossen.

| Metrik | Ergebnis |
|---|---:|
| Produktivklassen | 80 |
| Lines of Code (LOC) | 2.668 |
| Source Lines of Code (SLOC) | 2.664 |
| Cyclomatic Complexity – Durchschnitt | 1,65 |
| Cyclomatic Complexity – Summe | 270 |
| Methoden im Complexity-Profil | 164 |
| Höchste Cognitive Complexity | 9 |
| Methoden-/Konstruktor-Einträge im LOC-Profil | 186 |
| Erfasste Parameter | 214 |
| Durchschnittliche Parameterzahl | 1,15 |

Die Klassen verteilten sich hauptsächlich auf `FeedbackManagement` (36 Klassen) und `UserManagement` (32 Klassen). Die übrigen Klassen lagen in `common` (7), `config` (4) und im Backend-Hauptpackage (1).

Die LOC verteilten sich auf `FeedbackManagement` (1.356; 50,8 %), `UserManagement` (988; 37,0 %), `config` (244; 9,1 %), `common` (71; 2,7 %) und das Hauptpackage (9; 0,3 %). Die unterschiedlichen Methodenanzahlen stammten aus verschiedenen MetricsReloaded-Profilen und waren daher nicht direkt gleichzusetzen.

Die durchschnittliche zyklomatische Komplexität war niedrig. Einzelne größere Methoden und Konstruktoren prüften wir dennoch gezielt. Als auffälliges Beispiel zeigte das LOC-Profil `DevDataSeeder.initializeDefaultCategories(...)` mit 49 Source Lines. Die Messwerte dienten als Orientierung und waren allein kein Qualitätsurteil.

Die verfügbaren Analyseprofile von MetricsReloaded zeigten, dass unter anderem Klassenanzahl, Komplexität und Lines of Code getrennt ausgewertet wurden.

<p align="left">
  <img src="images/metricsreloaded-profile.png" alt="Auswahl der MetricsReloaded-Analyseprofile" width="500">
</p>

*Abbildung 1: Auswahl der Metrikprofile in IntelliJ MetricsReloaded.*

## 2. Test Coverage mit JaCoCo

Zur Messung der Testabdeckung integrierten wir **JaCoCo** über das Maven-Plugin. Der Report wurde beim Maven-Build erzeugt und war lokal unter `backend/target/site/jacoco/index.html` verfügbar.

Die erste Messung des gesamten Backends ergab gerundet 98 % Instruction Coverage und 90 % Branch Coverage. Die JaCoCo-Ausgangsansicht zeigte die Coverage-Verteilung auf Package-Ebene. Anschließend ergänzten wir gezielt Tests für die Security-Komponenten:

- `CustomUserDetailsService`: Laden eines vorhandenen Benutzers, unbekannte E-Mail-Adresse und inaktives Konto.
- `JwtAuthenticationFilter`: fehlender oder ungeeigneter Authorization-Header, gültiges und ungültiges Token, deaktivierter Benutzer, bereits vorhandene Authentifizierung sowie Fehler beim Token-Auslesen.
- `JwtService`: Token ohne Ablaufdatum.

Insgesamt ergänzten wir elf Tests. Die drei untersuchten Klassen erreichten danach jeweils 100 % Instruction und Branch Coverage. Die Detailberichte bestätigten die vollständige Abdeckung von `CustomUserDetailsService`, `JwtAuthenticationFilter` und `JwtService`. Die erneute Gesamtmessung wies 98 % Instruction Coverage und 93 % Branch Coverage aus. Damit lag die Abdeckung deutlich über dem angestrebten Richtwert von 80 %.

<p align="left">
  <img src="images/jacoco-backend-initial.png" alt="JaCoCo-Ausgangsmessung des Backends" width="720">
</p>

*Abbildung 2: Erste JaCoCo-Messung mit 98 % Instruction Coverage und 90 % Branch Coverage.*

<p align="left">
  <img src="images/jacoco-custom-user-details-service.png" alt="JaCoCo-Ergebnis für CustomUserDetailsService" width="720">
</p>

*Abbildung 3: `CustomUserDetailsService` nach Ergänzung der Tests mit 100 % Instruction und Branch Coverage.*

<p align="left">
  <img src="images/jacoco-jwt-authentication-filter.png" alt="JaCoCo-Ergebnis für JwtAuthenticationFilter" width="720">
</p>

*Abbildung 4: `JwtAuthenticationFilter` mit vollständiger Instruction- und Branch-Coverage.*

<p align="left">
  <img src="images/jacoco-jwt-service.png" alt="JaCoCo-Ergebnis für JwtService" width="720">
</p>

*Abbildung 5: `JwtService` mit vollständiger Instruction- und Branch-Coverage.*

<p align="left">
  <img src="images/jacoco-backend-final.png" alt="Abschließende JaCoCo-Gesamtmessung des Backends" width="720">
</p>

*Abbildung 6: Abschließende Gesamtmessung mit 98 % Instruction Coverage und 93 % Branch Coverage.*

Die verbleibenden nicht abgedeckten Verzweigungen lagen vor allem außerhalb der untersuchten Security-Klassen. Wir ergänzten Tests gezielt dort, wo sie fachlich sinnvolle Fälle absicherten, statt ausschließlich eine möglichst hohe Prozentzahl anzustreben.

## 3. Technical Debt und Regelverletzungen

Für die statische Analyse verwendeten wir **SonarQube Community Build** lokal in Docker. Die erste Analyse zeigte ein bestandenes Quality Gate, 97,8 % Coverage, 0,0 % Code-Duplizierung und fünf Findings: zwei Security- und drei Reliability-Findings. Maintainability-Findings wurden zunächst nicht angezeigt. Die Issue-Übersicht bestätigte diese Verteilung.

<p align="left">
  <img src="images/sonarqube-dashboard-initial.png" alt="SonarQube-Projektübersicht vor den Verbesserungen" width="720">
</p>

*Abbildung 7: SonarQube-Projektübersicht mit fünf Findings vor den Codeverbesserungen.*

<p align="left">
  <img src="images/sonarqube-issues-initial.png" alt="Ursprüngliche SonarQube-Issue-Liste" width="720">
</p>

*Abbildung 8: Ursprüngliche fünf Findings in `SecurityConfig`, `UpdateCategoryRequest` und `EmailAddress`.*

Die Findings und die vorgenommenen Maßnahmen:

| Bereich | Befund | Maßnahme / Entscheidung |
|---|---|---|
| Security – `SecurityConfig.java` | CSRF-Schutz wird deaktiviert; die Konfiguration war doppelt vorhanden. | Eine redundante CSRF-Konfiguration entfernen. Die verbleibende Deaktivierung bleibt für die aktuelle zustandslose JWT-Authentifizierung über den `Authorization: Bearer`-Header bestehen und wird als bewusste Architekturentscheidung dokumentiert. Bei Cookie-basierter Authentifizierung ist sie neu zu bewerten. |
| Reliability – `UpdateCategoryRequest.java` | Zwei Regex-Ausdrücke können durch Backtracking eine ungünstige Laufzeit aufweisen. | Beide Ausdrücke vereinfachen und die bestehenden Validierungs- und PATCH-Fälle durch Tests prüfen. |
| Reliability – `EmailAddress.java` | Die verschachtelten Wiederholungen der E-Mail-Regex können bei großen Eingaben problematisch sein. | Die Regex mit Atomic Groups und possessiven Quantifiers absichern sowie die maximale Gesamtlänge und Länge des lokalen Teils begrenzen. Die bestehenden Tests und zwei zusätzliche Längentests bleiben erfolgreich. |

Nach den Änderungen sank die Zahl der Findings von fünf auf eins. Die abschließende Issue-Ansicht zeigte nur noch den CSRF-Hinweis.

<p align="left">
  <img src="images/sonarqube-issues-final.png" alt="Verbleibendes SonarQube-Finding nach den Verbesserungen" width="720">
</p>

*Abbildung 9: Nach den Verbesserungen verbleibt ein CSRF-Hinweis in `SecurityConfig.java`. Übrige Regex-Findings sind nicht mehr vorhanden.*

Übrig blieb der CSRF-Hinweis. Der von SonarQube geschätzte Behebungsaufwand sank dabei von anfangs 1 Stunde und 5 Minuten auf 5 Minuten für das verbleibende Finding. Diese Werte waren Tool-Schätzungen und keine tatsächlich gemessene Arbeitszeit. Wir behoben den letzten Hinweis nicht durch eine pauschale Reaktivierung des Schutzes, sondern hielten die Entscheidung im Kontext der damaligen Authentifizierungsarchitektur fest. Die verbleibende Warnung wurde damit nicht als bestätigte Sicherheitslücke interpretiert, sondern fachlich bewertet.

Zusätzlich prüften wir mit `./mvnw versions:display-dependency-updates` verfügbare Dependency-Updates. Maven meldete neuere Versionen für `jjwt-api`, `jjwt-impl` und `jjwt-jackson` (jeweils 0.12.6 → 0.13.0) sowie `springdoc-openapi-starter-webmvc-ui` (3.2.0 → 3.3.0). Für das Spring Boot Maven Plugin wurde im Plugin Management 4.2.0 statt 4.1.2 angezeigt. Die Updates übernahmen wir zunächst nicht; vor einer Aktualisierung sollten Release Notes, Kompatibilität und mögliche Sicherheitskorrekturen geprüft werden. Die Versionsprüfung veränderte die `pom.xml` nicht.

## 4. Frontend-Entwicklung

Wir arbeiten an der Erweiterung der bestehenden CityFeedback-Anwendung mit **React 19** und **TypeScript**. Als Build-Tool verwenden wir **Vite** und für die Navigation **React Router**. Die Benutzeroberfläche umfasst die Bereiche Registrierung und Login sowie Dashboards für Bürger, Mitarbeitende und Administratoren.

Die Kommunikation mit dem Spring-Boot-Backend erfolgt über REST-Schnittstellen und JSON; für die Authentifizierung verwenden wir JWT. Für UI-Tests setzen wir **Vitest** und **React Testing Library** ein. Ein LLM unterstützt uns bei UI-Design-Ideen und Code-Verbesserungen; seine Vorschläge prüfen wir vor der Übernahme.

## 5. Reflexion zu Metriken und LLM-Einsatz

Die Arbeit mit Code-Metriken und statischen Analysewerkzeugen zeigte, dass sie eine hilfreiche Grundlage zur Bewertung der Softwarequalität bildeten. MetricsReloaded machte die Größe und Komplexität des Backends messbar und half dabei, auffällige Bereiche zu finden. JaCoCo zeigte anschließend, welche Teile des Codes durch Tests ausgeführt wurden. Die gezielte Erweiterung der Security-Tests erhöhte die Branch Coverage von 90 % auf 93 %. Gleichzeitig wurde deutlich, dass eine hohe Testabdeckung nicht automatisch die fachliche Korrektheit aller Funktionen garantierte.

SonarQube ergänzte die Messungen um konkrete Hinweise auf mögliche Sicherheits- und Zuverlässigkeitsprobleme. Die Zahl der Findings sank durch gezielte Änderungen von fünf auf eins. Besonders bei den CSRF-Hinweisen war eine Einordnung im Architekturkontext wichtig: Eine Warnung bedeutete nicht automatisch, dass die damalige Konfiguration falsch war. Auch die Prüfung der Maven-Abhängigkeiten lieferte zunächst Hinweise auf verfügbare Updates, aber keine automatische Empfehlung, diese sofort zu übernehmen.

Das LLM unterstützte uns beim Interpretieren der Messwerte, beim Finden möglicher Ursachen und beim Entwickeln von Testfällen und Lösungsvorschlägen. Nicht jeder Vorschlag wurde unverändert übernommen. Wir prüften Änderungen anhand der bestehenden Architektur und führten die Tests sowie die statische Analyse erneut aus. So blieb das LLM ein unterstützendes Werkzeug; die Verantwortung für Entscheidungen und Codequalität lag weiterhin bei uns als Entwicklern. Besonders wertvoll war die Kombination aus Vorschlag, eigener Bewertung und anschließender technischer Überprüfung.
