# Übung 4 – Advanced Java, TDD und LLM-gestützte Entwicklung

## Inhaltsverzeichnis

1. [Review der Implementierungsstrategie](#1-review-der-implementierungsstrategie)
2. [Testfälle definieren und validieren (TDD - Red)](#2-testfälle-definieren-und-validieren-tdd--red)
3. [Implementierung der Domänenlogik (TDD - Green)](#3-implementierung-der-domänenlogik-tdd--green)
4. [Tests erweitern und Refaktorisierung (TDD - Refactor)](#4-tests-erweitern-und-refaktorisierung-tdd--refactor)
5. [Modularität und Testbarkeit durch CI/CD sicherstellen](#5-modularität-und-testbarkeit-durch-cicd-sicherstellen)
6. [Kritische Reflexion zu TDD, DDD und LLM-gestützter Entwicklung](#6-kritische-reflexion-zu-tdd-ddd-und-llm-gestützter-entwicklung)


## 1. Review der Implementierungsstrategie

| Nr. | Bereich | LLM-Vorschlag | Entscheidung | Begründung |
|---|---|---|---|---|
| a.1 | Implementierungsstrategie | Statusänderungen ausschließlich über die Aggregate Root durchführen | Übernommen | Statusänderungen erfolgen über `Feedback.changeStatus()`. Dort werden ungültige Zustandsübergänge verhindert. |
| a.2 | Implementierungsstrategie | `Comment` als eigenständiges Aggregate modellieren | Nicht übernommen | `Comment` wurde als Entity innerhalb des `Feedback`-Aggregates umgesetzt. Ein eigenes Aggregate und Repository wären für den aktuellen Umfang unnötig komplex. |
| a.3 | Implementierungsstrategie | Bounded Contexts als eigenständige Microservices implementieren | Nicht übernommen | CityFeedback wird als modularer Monolith umgesetzt. Die Bounded Contexts bleiben getrennte Module innerhalb einer Anwendung. |
| b.1 | Domain Events | Domain Events als eigene Java Records definieren | Übernommen | Events wie `UserRegisteredEvent` und `FeedbackSubmittedEvent` sind unveränderliche Java Records. |
| b.2 | Domain Events | Domain Events nach ihren jeweiligen Bounded Contexts organisieren | Übernommen | User-Events liegen unter `usermanagement/domain/events`, Feedback-Events unter `feedbackmanagement/domain/events`. |
| c.1 | Implementierungsreihenfolge | Entwicklungsreihenfolge mit Feedback Management beginnen | Nicht übernommen | Die Entwicklung begann mit `UserManagement`, da Benutzerregistrierung und Authentifizierung die Grundlage für weitere Funktionen bilden. |
| c.2 | Implementierungsreihenfolge | Direkt PostgreSQL und Spring Data JPA verwenden | Zurückgestellt | Zunächst wurden Repository-Interfaces und In-Memory-Repositories verwendet, um die Domänenlogik unabhängig von einer Datenbank entwickeln und testen zu können. PostgreSQL ist für einen späteren Schritt vorgesehen. |

## 2. Testfälle definieren und validieren (TDD - Red)

Als erster Teil der Domänenlogik wurde die Validierung der E-Mail-Adresse und die Erzeugung eines gültigen Users betrachtet. Die Tests wurden mit JUnit 5 erstellt und decken positive Fälle, ungültige Eingaben und Grenzfälle ab.

Für `EmailAddress` wurden unter anderem gültige Adressen, die Normalisierung auf Kleinbuchstaben und das Entfernen äußerer Leerzeichen getestet. Negative Tests prüfen fehlende Bestandteile, mehrere `@`-Zeichen, Whitespace, leere Werte und aufeinanderfolgende Punkte. Für `User` wurden die Pflichtfelder, ungültige Namen, maximale Namenslängen sowie die Initialisierung des Kontostatus und das Domain Event geprüft.

Beispiel aus [`EmailAddressTest.java`](https://github.com/davidsfrs/city-feedback/blob/main/backend/src/test/java/com/cityfeedback/backend/usermanagement/domain/EmailAddressTest.java):

```java
@Test
void shouldNormalizeEmailAddressToLowerCase() {
    EmailAddress email = new EmailAddress("Max@Example.com");

    assertEquals("max@example.com", email.value());
}

@Test
void shouldRejectEmailWithoutAtSign() {
    assertThrows(IllegalArgumentException.class,
            () -> new EmailAddress("maxexample.com"));
}
```

Die vom LLM vorgeschlagenen Happy-Path- und Negativtests waren ein guter Ausgangspunkt. Sie wurden aber mit den tatsächlichen Regeln des Domänenmodells abgeglichen und um konkrete Randfälle ergänzt, beispielsweise doppelte Punkte und zu lange Namen. Nicht jeder denkbare Sonderfall wurde automatisch übernommen; entscheidend war, ob er eine definierte fachliche Regel überprüft.

## 3. Implementierung der Domänenlogik (TDD - Green)

Nach den Tests wurde `EmailAddress` als Java-Record implementiert. Der Konstruktor normalisiert den Wert und prüft das E-Mail-Format mit einem regulären Ausdruck. Dadurch muss die Validierungslogik nicht an mehreren Stellen wiederholt werden.

Auszug aus [`EmailAddress.java`](https://github.com/davidsfrs/city-feedback/blob/main/backend/src/main/java/com/cityfeedback/backend/usermanagement/domain/valueobjects/EmailAddress.java):

```java
public record EmailAddress(String value) {

    public EmailAddress {
        if (value == null) {
            throw new IllegalArgumentException(
                    "Email address must not be null"
            );
        }

        value = value.strip().toLowerCase(Locale.ROOT);

        if (!EMAIL_PATTERN.matcher(value).matches()
                || value.contains("..")) {
            throw new IllegalArgumentException(
                    "Invalid email address"
            );
        }
    }
}
```

Das `User`-Aggregate prüft seine Pflichtfelder, normalisiert Vor- und Nachnamen und begrenzt deren Länge. Bei seiner Erzeugung startet das Konto mit dem Status `ACTIVE`; außerdem wird ein `UserRegisteredEvent` registriert. Die Registrierung wird durch `UserService.registerCitizen(...)` koordiniert: Das Passwort wird geprüft und gehasht, die E-Mail-Adresse validiert, eine bereits registrierte Adresse abgelehnt und der User anschließend gespeichert.

Auszug aus [`UserService.java`](https://github.com/davidsfrs/city-feedback/blob/main/backend/src/main/java/com/cityfeedback/backend/usermanagement/application/services/UserService.java):

```java
EmailAddress emailAddress = new EmailAddress(command.email());

if (userRepository.existsByEmail(emailAddress)) {
    throw new EmailAlreadyRegisteredException();
}

String passwordHash = passwordHasher.hash(rawPassword);

User user = new User(
        UUID.randomUUID(),
        command.firstName(),
        command.lastName(),
        emailAddress,
        passwordHash,
        UserRole.CITIZEN
);

userRepository.save(user);
domainEventPublisher.publishAll(user.pullDomainEvents());
```

Das LLM unterstützte beim Vergleichen von Implementierungsvarianten und beim Erklären von Records, Enums, Streams und regulären Ausdrücken. Die Vorschläge wurden nur übernommen, wenn sie zu den bestehenden Tests und der DDD-Struktur passten.

## 4. Tests erweitern und Refaktorisierung (TDD - Refactor)

Nach der ersten erfolgreichen Implementierung wurde die Testsuite um weitere Randfälle ergänzt. Dazu gehören leere oder null-Werte, ungültige E-Mail-Formate, Namen mit mehr als 100 Zeichen, fehlende Pflichtfelder und doppelt registrierte E-Mail-Adressen. Auch die Passwortvalidierung der Registrierung wurde auf leere Passwörter und die Mindestlänge geprüft.

Ein wichtiger Refactoring-Schritt war die klare Trennung der Verantwortlichkeiten: `EmailAddress` validiert und normalisiert die E-Mail-Adresse, `User` schützt seine eigenen Invarianten und `UserService` koordiniert den Registrierungsablauf. Die Speicherung erfolgt über das `UserRepository`-Interface; die In-Memory-Implementierung verwendet eine Map und Streams zur Suche nach bereits vorhandenen E-Mail-Adressen. Außerdem wird das Domain Event erst nach erfolgreichem Speichern veröffentlicht. Ein Test stellt sicher, dass bei einem Fehler während des Speicherns kein Event veröffentlicht wird.

Beispiel aus [`UserServiceTest.java`](https://github.com/davidsfrs/city-feedback/blob/main/backend/src/test/java/com/cityfeedback/backend/usermanagement/application/UserServiceTest.java):

```java
@Test
void shouldRejectRegistrationWithDuplicateEmail() {
    userService.registerCitizen(registrationCommand(
            "Max", "Mustermann", "max@example.com", "securePassword123"
    ));

    assertThrows(EmailAlreadyRegisteredException.class, () ->
            userService.registerCitizen(registrationCommand(
                    "Anna", "Musterfrau", "max@example.com", "anotherPassword123"
            ))
    );
}
```

Weitergehende Abstraktionen wurden nicht eingeführt, wenn sie die Implementierung nur komplizierter gemacht hätten. Nach den Refactorings wurden die Tests erneut ausgeführt, um das bestehende Verhalten abzusichern.

## 5. Modularität und Testbarkeit durch CI/CD sicherstellen

Der Bounded Context `UserManagement` ist in Domäne, Anwendung und Infrastruktur gegliedert. `User` und `EmailAddress` enthalten die fachlichen Regeln, `UserService` koordiniert den Registrierungsfall und `UserRepository` definiert die benötigten Speicheroperationen. Die Klasse `InMemoryUserRepository` implementiert dieses Interface, sodass der Service nicht von einer konkreten Speichertechnologie abhängig ist. Abhängigkeiten wie Repository, Passwort-Hasher und Event-Publisher werden über den Konstruktor übergeben und können in Tests durch Test-Doubles oder Mocks ersetzt werden.

Die automatisierte Prüfung erfolgt über GitHub Actions. Der Backend-Job richtet Java 21 ein und führt im Verzeichnis `backend` den Maven-Wrapper mit `./mvnw --batch-mode verify` aus. Dadurch werden die Maven-Prüfungen einschließlich der JUnit-Tests automatisiert ausgeführt. Der Workflow wird bei Pushes und Pull Requests nach `main` gestartet. Die Workflow-Definition liegt in [`.github/workflows/ci.yml`](https://github.com/davidsfrs/city-feedback/blob/main/.github/workflows/ci.yml).

Das Repository-Interface ist in [`UserRepository.java`](https://github.com/davidsfrs/city-feedback/blob/main/backend/src/main/java/com/cityfeedback/backend/usermanagement/domain/repositories/UserRepository.java) definiert; die In-Memory-Implementierung befindet sich in [`InMemoryUserRepository.java`](https://github.com/davidsfrs/city-feedback/blob/main/backend/src/main/java/com/cityfeedback/backend/usermanagement/infrastructure/persistence/InMemoryUserRepository.java).

## 6. Kritische Reflexion zu TDD, DDD und LLM-gestützter Entwicklung

TDD führte dazu, dass die erwarteten Regeln für E-Mail-Adressen und User bereits vor beziehungsweise während der Implementierung konkret formuliert wurden. 
Die Tests gaben schnelles Feedback und halfen, Fehler bei ungültigen Eingaben früh zu erkennen. 
Besonders hilfreich war die Trennung zwischen Value Object, Aggregate und Anwendungsservice, weil jede Klasse eine klar umrissene Verantwortung erhielt. 

DDD erforderte zunächst mehr Planung, machte aber nachvollziehbar, wo Validierung und Registrierungsablauf hingehören. 

Das LLM war nützlich, um Testideen zu sammeln, Regex-Varianten zu diskutieren und Java-Code erklären zu lassen. 
Die Vorschläge waren jedoch nicht immer vollständig oder optimal auf die vorhandene Architektur abgestimmt. Deshalb wurden Tests und Implementierungen kritisch geprüft und nicht ungeprüft übernommen. 
Durch das schrittweise Vorgehen und das Erklären der Codeentscheidungen wurde sichergestellt, dass die Implementierung verstanden und nicht nur kopiert wurde. 
Für Testideen und kleinere Implementierungsalternativen eignet sich ein LLM gut; fachliche Entscheidungen und die abschließende Qualitätskontrolle bleiben Aufgabe des Entwicklers.