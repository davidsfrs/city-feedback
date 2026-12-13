# CI/CD Pipeline

CityFeedback verwendet GitHub Actions zur Continuous Integration.
Bei jedem Push und bei Pull Requests nach `main` werden Backend und Frontend automatisch geprüft.

### Einführung
**Continuous Integration (CI)** bezeichnet die regelmäßige Integration von Codeänderungen in ein gemeinsames Repository. Dabei werden Builds und automatisierte Tests ausgeführt, um Fehler frühzeitig zu erkennen. **Continuous Delivery/Deployment (CD)** erweitert diesen Prozess, indem die Software automatisch für die Veröffentlichung vorbereitet (Delivery) oder direkt in die Produktionsumgebung übertragen wird (Deployment).

CI/CD unterstützt die Softwareentwicklung durch die Automatisierung wiederkehrender Aufgaben, eine höhere Softwarequalität, schnellere Fehlererkennung und zuverlässigere Releases. Automatisierte Builds und Tests werden in eine Pipeline integriert, die beispielsweise bei jedem Push oder Pull Request gestartet wird. Dadurch wird jede Codeänderung automatisch überprüft, bevor sie in das Hauptprojekt übernommen oder veröffentlicht wird.

### Warum GitHub Actions?
Das Repository liegt bereits auf GitHub. GitHub Actions ist deshalb eine naheliegende Wahl: Die Workflow-Dateien liegen direkt im Repository, Commits und Pull Requests können automatisch geprüft werden, und die Ergebnisse sind auf GitHub sichtbar. Man benötigst für den Einstieg weder einen eigenen Jenkins-Server noch eine separate CI-Plattform.

### Pipeline Aufbau
- Backend: Java 21, Maven, automatisierte Tests und Build
- Frontend: Node.js, npm und Produktions-Build
- Fehlerhafte Prüfungen führen zu einem fehlgeschlagenen Workflow.

### Tests
Es wurden folgende beispielhafte Tests erstellt und durchgeführt, um die Pipeline zu testen:
- **BackendApplicationTests:** Testet, ob die Spring-Boot-Anwendung erfolgreich startet.
- **FeedbackTest:** Testet, ob ein Feedback-Objekt korrekt erstellt wird.
- **FeedbackValidationTest:** Testet, ob die Validierung einen leeren Titel zurückweist.

### Deployment
Ein automatisches Deployment ist für eine spätere Projektphase
vorgesehen. Die aktuelle Pipeline führt noch kein Deployment aus.

Die CityFeedback-Anwendung könnte zukünftig automatisiert über die CI/CD-Pipeline deployed werden. 
Nach erfolgreichen Builds und Tests würden Backend und Frontend automatisch auf einer Cloud-Plattform bereitgestellt. 
Mögliche Plattformen wären **Render, Railway, AWS oder Azure**. Render und Railway bieten eine einfache Einrichtung und geringe Einstiegshürden, während AWS und Azure mehr Flexibilität und Skalierbarkeit bieten, jedoch eine höhere Komplexität und teilweise höhere Kosten mit sich bringen. 
Für ein kleineres Projekt wären Render oder Railway daher zunächst geeignete Optionen.

