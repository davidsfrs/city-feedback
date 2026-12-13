# CI/CD Pipeline – CityFeedback

## Inhaltsverzeichnis

1. [Einführung](#1-einführung)
2. [Warum GitHub Actions?](#2-warum-github-actions)
3. [Aufbau der Pipeline](#3-aufbau-der-pipeline)
4. [Automatisierte Tests](#4-automatisierte-tests)
5. [Deployment](#5-deployment)

---

## 1. Einführung

CityFeedback verwendet **GitHub Actions** zur Continuous Integration (CI). Bei jedem Push und bei Pull Requests nach `main` werden Backend und Frontend automatisch überprüft.

**Continuous Integration (CI)** bezeichnet die regelmäßige Integration von Codeänderungen in ein gemeinsames Repository. Dabei werden Builds und automatisierte Tests ausgeführt, um Fehler frühzeitig zu erkennen.

**Continuous Delivery/Deployment (CD)** erweitert diesen Prozess, indem die Software automatisch für die Veröffentlichung vorbereitet (Delivery) oder direkt in die Produktionsumgebung übertragen wird (Deployment).

CI/CD unterstützt die Softwareentwicklung durch die Automatisierung wiederkehrender Aufgaben, eine höhere Softwarequalität, schnellere Fehlererkennung und zuverlässigere Releases.

## 2. Warum GitHub Actions?

Da das Repository bereits auf GitHub liegt, ist GitHub Actions eine naheliegende Wahl. Die Workflow-Dateien werden direkt im Repository verwaltet. Commits und Pull Requests können automatisch überprüft werden, und die Ergebnisse sind unmittelbar auf GitHub sichtbar.

Für den Einstieg wird weder ein eigener Jenkins-Server noch eine separate CI-Plattform benötigt.

## 3. Aufbau der Pipeline

Die CI-Pipeline besteht aus zwei unabhängigen Bereichen:

- **Backend:** Java 21, Maven, automatisierte Tests und Build.
- **Frontend:** Node.js, npm und Erstellung des Production Builds.

Die Pipeline wird bei relevanten Änderungen automatisch gestartet. Schlägt eine Prüfung fehl, wird der Workflow als fehlgeschlagen markiert. Dadurch können Fehler frühzeitig erkannt und behoben werden.

<img src="images/ci-pipeline-success.png" alt="Erfolgreiche CI-Pipeline" width="700">

*Abbildung 1: Erfolgreiche Ausführung der CI-Pipeline mit GitHub Actions.*

## 4. Automatisierte Tests

Zur Überprüfung der Pipeline und der Anwendungslogik wurden unter anderem folgende Tests erstellt und ausgeführt:

- **BackendApplicationTests:** Überprüft, ob die Spring-Boot-Anwendung erfolgreich startet.
- **FeedbackTest:** Überprüft, ob ein Feedback-Objekt korrekt erstellt wird.
- **FeedbackValidationTest:** Überprüft, ob die Validierung einen leeren Titel zurückweist.

Die Tests werden im Rahmen des CI-Workflows automatisch ausgeführt.

## 5. Deployment

Ein automatisches Deployment ist für eine spätere Projektphase vorgesehen. Die aktuelle Pipeline führt noch kein Deployment aus.

Zukünftig könnten Backend und Frontend nach erfolgreichen Builds und Tests automatisch auf einer Cloud-Plattform bereitgestellt werden.

Mögliche Plattformen sind **Render, Railway, AWS oder Azure**. Render und Railway bieten eine einfache Einrichtung und geringe Einstiegshürden. AWS und Azure bieten hingegen mehr Flexibilität und Skalierbarkeit, sind jedoch komplexer in der Einrichtung und können höhere Kosten verursachen.

Für ein kleineres Projekt wie CityFeedback wären Render oder Railway zunächst geeignete Optionen.
