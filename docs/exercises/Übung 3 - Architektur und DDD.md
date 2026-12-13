# Übung 3 – Architektur und Domain-Driven Design

## Inhaltsverzeichnis

1. [Event Storming](#1-event-storming)
2. [Domänenmodell](#2-domänenmodell)
3. [Bounded Contexts](#3-bounded-contexts)
   - [3.1 Identifizierte Bounded Contexts](#31-identifizierte-bounded-contexts)
   - [3.2 Beziehungen zwischen den Bounded Contexts](#32-beziehungen-zwischen-den-bounded-contexts)
   - [3.3 Context Map](#33-context-map)
   - [3.4 Begründung der Aufteilung](#34-begründung-der-aufteilung)
4. [Entitäten und Aggregates](#4-entitäten-und-aggregates)
   - [4.1 Aggregates in CityFeedback](#41-aggregates-in-cityfeedback)
   - [4.2 Aggregate im Detail](#42-aggregate-im-detail)
   - [4.3 Value Objects](#43-value-objects)
   - [4.4 Beziehungen zwischen den Aggregates](#44-beziehungen-zwischen-den-aggregates)
   - [4.5 Begründung des Aggregate-Designs](#45-begründung-des-aggregate-designs)
5. [Domain Services und Repositories](#5-domain-services-und-repositories)
   - [5.1 Services](#51-services)
   - [5.2 Repositories](#52-repositories)
   - [5.3 Zusammenspiel von Services und Repositories](#53-zusammenspiel-von-services-und-repositories)
   - [5.4 Architektur und Verantwortlichkeiten](#54-architektur-und-verantwortlichkeiten)
6. [Implementierungsstrategie](#6-implementierungsstrategie)
   - [6.1 Vorgehensweise](#61-vorgehensweise)
   - [6.2 Paketstruktur](#62-paketstruktur)
   - [6.3 Beispiel: Domänenmodell im Code](#63-beispiel-domänenmodell-im-code)
   - [6.4 Zusammenfassung](#64-zusammenfassung)

---

## 1. Event Storming

Im Rahmen des Event Stormings wurden die zentralen Geschäftsprozesse von CityFeedback analysiert und visualisiert. Ziel war es, die wichtigsten Ereignisse, beteiligten Akteure und Interaktionen innerhalb des Systems zu identifizieren.

Dabei wurden drei wesentliche Prozesse betrachtet: die Registrierung und Anmeldung von Benutzern, das Einreichen und Bearbeiten von Feedbacks sowie das Hinzufügen von Kommentaren.

Die Ereignisse wurden in ihrer zeitlichen Reihenfolge dargestellt und mit den zugehörigen Commands, Akteuren und Entscheidungen verknüpft. Dadurch entstand eine Übersicht über die fachlichen Abläufe und Zusammenhänge innerhalb des Systems.

Die identifizierten Ereignisse bilden die Grundlage für das anschließende Domänenmodell und die Definition der Bounded Contexts.

<img src="images/event-storming.png" alt="Event-Storming-Diagramm von CityFeedback" width="700">

---

## 2. Domänenmodell

Das UML-Klassendiagramm zeigt die zentralen Domänenobjekte des CityFeedback-Systems und deren Beziehungen zueinander. Es umfasst die Entitäten `User`, `Feedback`, `FeedbackCategory` und `Comment` sowie das Value Object `EmailAddress` und die zugehörigen Enumerationen. `Comment` ist dabei eine Entity innerhalb des `Feedback`-Aggregates und keine eigenständige Aggregate Root. `Notification` ist weiterhin Teil des konzeptionellen Modells, aber noch nicht implementiert.

Die Beziehungen verdeutlichen, welche Objekte miteinander verknüpft sind und wie sie innerhalb des Systems zusammenhängen.

Das Domänenmodell bildet die Grundlage für die weitere Aufteilung der Anwendung in Bounded Contexts sowie für die Definition der zugehörigen Aggregates, Domain Services und Repositories.

```mermaid
classDiagram
direction TB

    class User {
        <<entity>>
        -UUID id
        -String firstName
        -String lastName
        -EmailAddress email
        -String passwordHash
        -UserRole role
        -AccountStatus accountStatus
        +activate()
        +deactivate()
        +changeRole(UserRole)
        +updateName(String, String)
    }

    class FeedbackCategory {
        <<entity>>
        -UUID categoryId
        -String name
        -String description
        -boolean active
        +activate()
        +deactivate()
        +updateDetails(String, String)
        +validateUsableForNewFeedback()
    }

    class EmailAddress {
        <<valueobject>>
        +String value
    }

    class UserRole {
        <<enumeration>>
        CITIZEN
        STAFF
        ADMIN
    }

    class AccountStatus {
        <<enumeration>>
        ACTIVE
        INACTIVE
    }

    class Feedback {
        <<entity / aggregate root>>
        -UUID id
        -String title
        -String description
        -LocalDateTime createdAt
        -LocalDateTime updatedAt
        -FeedbackStatus status
        -UUID citizenId
        -UUID categoryId
        -List~Comment~ comments
        +addComment(UUID, String) Comment
        +getComments() List~Comment~
        +findCommentById(UUID) Optional~Comment~
        +changeStatus(FeedbackStatus)
    }

    class FeedbackStatus {
        <<enumeration>>
        SUBMITTED
        UNDER_REVIEW
        ACCEPTED
        REJECTED
        IN_PROGRESS
        RESOLVED
    }

    class Comment {
        <<entity>>
        -UUID id
        -UUID feedbackId
        -UUID authorId
        -String content
        -LocalDateTime createdAt
    }

    class Notification {
        <<entity / conceptual>>
        -UUID id
        -UUID recipientId
        -UUID feedbackId
        -NotificationType type
        -NotificationStatus status
        -String title
        -String message
        -LocalDateTime createdAt
        -LocalDateTime readAt
        +markAsRead()
    }

    class NotificationType {
        <<enumeration>>
        FEEDBACK_SUBMITTED
        COMMENT_CREATED
        FEEDBACK_REJECTED
        FEEDBACK_RESOLVED
        FEEDBACK_STATUS_CHANGED
    }

    class NotificationStatus {
        <<enumeration>>
        UNREAD
        READ
    }

    User "1" *-- "1" EmailAddress : email
    User ..> UserRole : role
    User ..> AccountStatus : accountStatus

    User "1" --> "0..*" Feedback : citizenId
    FeedbackCategory "1" --> "0..*" Feedback : categoryId
    Feedback ..> FeedbackStatus : status

    Feedback "1" *-- "0..*" Comment : comments
    User "1" --> "0..*" Comment : authorId

    Feedback "1" --> "0..*" Notification : feedbackId
    User "1" --> "0..*" Notification : recipientId

    Notification ..> NotificationType : type
    Notification ..> NotificationStatus : status
```

---

## 3. Bounded Contexts

### 3.1 Identifizierte Bounded Contexts

Für CityFeedback wurden drei Bounded Contexts identifiziert. Jeder Context bildet einen eigenständigen fachlichen Verantwortungsbereich innerhalb der Anwendung ab.

| Bounded Context            | Verantwortung                                                                                                                      | Events                                                         | Aggregates                     |
| -------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- | ------------------------------ |
| **UserManagement**         | Registrierung und Verwaltung von Benutzern, Anmeldung sowie Verwaltung von Rollen und Kontostatus.                                 | `UserRegistered`                                               | `User`                         |
| **FeedbackManagement**     | Erstellung und Verwaltung von Feedbacks, Zuordnung von Kategorien, Hinzufügen von Kommentaren und Änderung des Bearbeitungsstatus. | `FeedbackSubmitted`, `FeedbackStatusChanged`, `CommentCreated` | `Feedback`, `FeedbackCategory` |
| **NotificationManagement** | Erstellung und Verwaltung von Benachrichtigungen für Benutzer, beispielsweise bei neuen Kommentaren oder Statusänderungen.         | `NotificationCreated`                                          | `Notification`                 |

### 3.2 Beziehungen zwischen den Bounded Contexts

Die einzelnen Contexts arbeiten zusammen, bleiben aber fachlich voneinander getrennt:

- **UserManagement und FeedbackManagement:** Feedbacks und Kommentare werden über die jeweilige Benutzer-ID einem Benutzer zugeordnet.
- **FeedbackManagement und NotificationManagement:** Fachliche Ereignisse wie `FeedbackSubmitted`, `FeedbackStatusChanged` und `CommentCreated` können Benachrichtigungen auslösen.
- **UserManagement und NotificationManagement:** Benachrichtigungen werden über die Benutzer-ID einem Empfänger zugeordnet.

### 3.3 Context Map

Das folgende Diagramm stellt die Abhängigkeiten und Kommunikationswege zwischen den drei Bounded Contexts dar.

```mermaid
flowchart LR
    UM["UserManagement"]
    FM["FeedbackManagement"]
    NM["NotificationManagement"]

    UM -.->|"User-ID"| FM
    FM ==>|"Domain Events"| NM
    UM -.->|"Empfänger-ID"| NM
```

*Gestrichelte Pfeile kennzeichnen Referenzen über IDs. Der durchgezogene Pfeil kennzeichnet die Kommunikation über Domain Events.*

### 3.4 Begründung der Aufteilung

Die Aufteilung orientiert sich an den unterschiedlichen fachlichen Verantwortlichkeiten. `UserManagement` konzentriert sich auf die Verwaltung der Benutzer, während `FeedbackManagement` den gesamten Lebenszyklus eines Feedbacks abbildet. `NotificationManagement` übernimmt die davon getrennte Kommunikation mit den Benutzern.

Durch diese Trennung bleiben die einzelnen Fachbereiche übersichtlich und können unabhängig voneinander weiterentwickelt werden.

---

## 4. Entitäten und Aggregates

### 4.1 Aggregates in CityFeedback

Für CityFeedback ergibt sich folgende Zuordnung:

| Aggregate        | Aggregate Root     | Bounded Context        |
| ---------------- | ------------------ | ---------------------- |
| User             | `User`             | UserManagement         |
| Feedback         | `Feedback`         | FeedbackManagement     |
| FeedbackCategory | `FeedbackCategory` | FeedbackManagement     |
| Notification     | `Notification`     | NotificationManagement |

`Comment` ist kein eigenständiges Aggregate. Die Entity wird innerhalb des `Feedback`-Aggregates verwaltet und besitzt eine eigene Identität, aber kein eigenes Repository. Die eigenständigen Aggregate werden über ihre jeweiligen Repository-Schnittstellen geladen und gespeichert. Beziehungen zwischen Aggregates werden über IDs abgebildet.

`EmailAddress` ist dagegen ein Value Object und gehört zum User-Aggregate.

### 4.2 Aggregate im Detail

Die folgende Tabelle beschreibt die Attribute, Methoden und Invarianten der einzelnen Aggregates.

| Aggregate            | Attribute                                                                                                                                                                                                                                            | Methoden                                                                                                                   | Invarianten                                                                                                                                                    |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **User**             | `id: UUID`<br>`firstName: String`<br>`lastName: String`<br>`email: EmailAddress`<br>`passwordHash: String`<br>`role: UserRole`<br>`accountStatus: AccountStatus`                          | `activate()`<br>`deactivate()`<br>`changeRole(UserRole)`<br>`updateName(String, String)`                                  | Die E-Mail-Adresse muss gültig sein und wird normalisiert. E-Mail-Adressen müssen eindeutig sein.                                                              |
| **Feedback**         | `id: UUID`<br>`title: String`<br>`description: String`<br>`createdAt: LocalDateTime`<br>`updatedAt: LocalDateTime`<br>`status: FeedbackStatus`<br>`citizenId: UUID`<br>`categoryId: UUID`<br>`comments: List<Comment>` | `addComment(UUID, String)`<br>`getComments()`<br>`findCommentById(UUID)`<br>`changeStatus(FeedbackStatus)` | Jedes Feedback besitzt eine eindeutige ID und ist einem Benutzer sowie einer Kategorie zugeordnet. Kommentare werden innerhalb des Feedback-Aggregates verwaltet. |
| **FeedbackCategory** | `categoryId: UUID`<br>`name: String`<br>`description: String`<br>`active: boolean`                                                                                                        | `activate()`<br>`deactivate()`<br>`updateDetails(String, String)`<br>`validateUsableForNewFeedback()`                      | Nur aktive Kategorien dürfen für neue Feedbacks verwendet werden.                                                                                              |
| **Notification**     | `id: UUID`<br>`recipientId: UUID`<br>`feedbackId: UUID`<br>`type: NotificationType`<br>`title: String`<br>`message: String`<br>`createdAt: LocalDateTime`<br>`readAt: LocalDateTime`      | `markAsRead()`                                                                                                             | Jede Benachrichtigung besitzt einen Empfänger. Eine gelesene Benachrichtigung erhält einen Lesezeitpunkt.                                                     |

Die `Comment`-Entity besitzt folgende Attribute und Regeln, wird jedoch nicht als eigenständiges Aggregate geführt:

| Entity    | Attribute                                                                                                                          | Verhalten und Invarianten                                                                                       |
| --------- | ---------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------- |
| **Comment** | `id: UUID`<br>`feedbackId: UUID`<br>`authorId: UUID`<br>`content: String`<br>`createdAt: LocalDateTime`                           | Gehört zu genau einem Feedback und besitzt einen Autor. Der Inhalt darf nach dem Trimmen nicht leer sein und maximal 1.000 Zeichen umfassen. |

**Hinweis:** Die Invarianten sind teilweise fachlich formulierte Regeln. Insbesondere die konkreten Validierungsregeln sollten mit den jeweiligen Tests und Klassen abgeglichen werden. `Notification` ist weiterhin ein konzeptioneller Entwurf und noch nicht implementiert.

### 4.3 Value Objects

Neben den Aggregates gibt es Value Objects. Sie besitzen keine eigene Identität und werden ausschließlich durch ihre Werte bestimmt.

| Value Object     | Attribute       | Regeln                                                                                                             |
| ---------------- | --------------- | ------------------------------------------------------------------------------------------------------------------ |
| **EmailAddress** | `value: String` | Die E-Mail-Adresse muss ein gültiges Format besitzen. Sie wird bei der Erstellung in Kleinbuchstaben normalisiert. |

### 4.4 Beziehungen zwischen den Aggregates

Die eigenständigen Aggregate referenzieren andere Aggregate über IDs. `Comment` ist dagegen Bestandteil des `Feedback`-Aggregates und wird von diesem verwaltet.

```mermaid
flowchart TD
    U["User<br/>Aggregate Root"]
    F["Feedback<br/>Aggregate Root"]
    C["FeedbackCategory<br/>Aggregate Root"]
    CM["Comment<br/>Entity innerhalb Feedback"]
    N["Notification<br/>konzeptionell"]
    E["EmailAddress<br/>Value Object"]

    U -->|"email"| E
    F -.->|"citizenId"| U
    F -.->|"categoryId"| C
    F -->|"enthält 0..* Comments"| CM
    CM -.->|"authorId"| U
    N -.->|"recipientId"| U
    N -.->|"feedbackId"| F
```

*Gestrichelte Pfeile kennzeichnen Referenzen über IDs. Der durchgezogene Pfeil von `Feedback` zu `Comment` stellt die Zugehörigkeit der Comment-Entities zum Feedback-Aggregate dar.*

### 4.5 Begründung des Aggregate-Designs

Die Aufteilung in eigenständige Aggregates ermöglicht es, die Domänenobjekte unabhängig voneinander zu verwalten und zu testen. Jedes Aggregate schützt seine eigenen fachlichen Regeln. `Feedback` ist für die Konsistenz seiner Kommentare verantwortlich: Neue Kommentare werden über `addComment(...)` hinzugefügt, und der Zugriff erfolgt über `getComments()` beziehungsweise `findCommentById(...)`. Die `Comment`-Entity besitzt zwar eine eigene Identität, kann aber nicht unabhängig vom zugehörigen Feedback gespeichert oder geladen werden.

Das Value Object `EmailAddress` stellt sicher, dass die E-Mail-Adresse innerhalb des User-Aggregates einheitlich und gültig behandelt wird.

---

## 5. Domain Services und Repositories

Ein **Domain Service** enthält Fachlogik, die nicht sinnvoll zu einer einzelnen Entität oder Aggregate Root gehört.

Ein **Anwendungsservice** steuert dagegen den Ablauf eines Anwendungsfalls: Er lädt oder erzeugt Aggregates, ruft deren Methoden auf und speichert sie über ein Repository.

Ein **Repository** stellt aus Sicht der Domäne eine Schnittstelle zum Speichern und Laden von Aggregates bereit. Die Domäne muss dabei nicht wissen, ob die Daten beispielsweise in einer Datenbank oder zunächst im Arbeitsspeicher gespeichert werden.

### 5.1 Services

In CityFeedback übernehmen die Anwendungsservices die Steuerung der fachlichen Anwendungsfälle. Sie greifen auf die Repository-Schnittstellen zu und rufen die entsprechenden Methoden der Aggregates auf.

| Service             | Art               | Aufgabe                                                                                                                                  | Methoden                                                                                                                                                                                                          |
| ------------------- | ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **UserService**     | Anwendungsservice | Steuert Registrierung, Anmeldung und Verwaltung von Benutzern.                                                                           | `registerCitizen(...)`<br>`login(...)`<br>`activateUser(UUID)`<br>`deactivateUser(UUID)`<br>`changeUserRole(UUID, UserRole)`<br>`getAllUsers()`<br>`findByEmail(String)`<br>`updateOwnName(UUID, String, String)` |
| **FeedbackService** | Anwendungsservice | Steuert das Erstellen, Abrufen und Ändern von Feedbacks. Prüft dabei unter anderem, ob eine Kategorie existiert und aktiv ist.           | `submitFeedback(...)`<br>`getFeedbackById(UUID, UUID)`<br>`getFeedbackById(UUID)`<br>`getFeedbacksByCitizen(UUID)`<br>`getAllFeedbacks()`<br>`changeFeedbackStatus(...)`                                           |
| **CommentService**  | Anwendungsservice | Steuert das Erstellen und Abrufen von Kommentaren. Berücksichtigt dabei die Berechtigungen der Benutzer.                                 | `createCommentAsAuthor(...)`<br>`getCommentsByFeedbackId(...)`<br>`getCommentById(...)`                                                                                                                           |
| **CategoryService** | Anwendungsservice | Steuert die Verwaltung von Feedback-Kategorien, einschließlich Erstellung, Aktualisierung und Aktivierung beziehungsweise Deaktivierung. | `createCategory(String, String)`<br>`getCategoryById(UUID)`<br>`getAllCategories()`<br>`getActiveCategories()`<br>`activateCategory(UUID)`<br>`deactivateCategory(UUID)`<br>`updateCategory(...)`                 |

**Domain Services:** Für CityFeedback ist derzeit kein eigenständiger Domain Service vorgesehen. Die fachlichen Regeln liegen überwiegend in den Aggregates. Die Anwendungsservices koordinieren die Abläufe zwischen den Aggregates und Repositories.

### 5.2 Repositories

Die Repository-Interfaces gehören zur Domänenschicht und definieren die Methoden zum Speichern und Abrufen der jeweiligen Aggregates. Die konkreten Implementierungen befinden sich in der Infrastrukturschicht.

| Repository                     | Aggregate        | Methoden                                                                                                                                                                   |
| ------------------------------ | ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **UserRepository**             | User             | `save(User)`<br>`findById(UUID): Optional<User>`<br>`findByEmail(EmailAddress): Optional<User>`<br>`existsByEmail(EmailAddress): boolean`<br>`findAll(): List<User>`       |
| **FeedbackRepository**         | Feedback         | `save(Feedback)`<br>`findById(UUID): Optional<Feedback>`<br>`findByCommentId(UUID): Optional<Feedback>`<br>`findAll(): List<Feedback>`<br>`findByCitizenId(UUID): List<Feedback>` |
| **FeedbackCategoryRepository** | FeedbackCategory | `save(FeedbackCategory)`<br>`findById(UUID): Optional<FeedbackCategory>`<br>`findAll(): List<FeedbackCategory>`<br>`existsByNameForAnotherCategory(String, UUID): boolean` |

Ein eigenes `CommentRepository` ist nicht erforderlich, da Kommentare zusammen mit dem übergeordneten `Feedback`-Aggregate gespeichert und geladen werden. Die Methode `findByCommentId(UUID)` des `FeedbackRepository` ermittelt das Feedback, zu dem ein bestimmter Kommentar gehört.

### 5.3 Zusammenspiel von Services und Repositories

Die folgende Darstellung zeigt beispielhaft den Ablauf beim Erstellen eines neuen Feedbacks:

```mermaid
flowchart TD
    A["FeedbackService"]
    B["FeedbackCategoryRepository"]
    C["FeedbackCategory"]
    D["Feedback"]
    E["FeedbackRepository"]

    A -->|"1. Kategorie abrufen"| B
    B -->|"2. Kategorie zurückgeben"| C
    A -->|"3. Kategorie prüfen und Feedback erstellen"| D
    A -->|"4. Feedback speichern"| E
```

Der `FeedbackService` lädt zunächst die zugehörige Kategorie über das `FeedbackCategoryRepository`. Anschließend wird geprüft, ob die Kategorie aktiv ist. Ist dies der Fall, wird ein neues Feedback erstellt und über das `FeedbackRepository` gespeichert.

Auch Kommentare werden über das `Feedback`-Aggregate verwaltet. Der `CommentService` lädt das Feedback, prüft die Zugriffsberechtigung, fügt den Kommentar mit `feedback.addComment(...)` hinzu und speichert anschließend das aktualisierte Feedback über das `FeedbackRepository`. Für den Abruf eines einzelnen Kommentars kann das Repository mit `findByCommentId(commentId)` zunächst das zugehörige Feedback finden; anschließend wird der Kommentar innerhalb dieses Aggregates mit `findCommentById(commentId)` gesucht.

### 5.4 Architektur und Verantwortlichkeiten

Die Repository-Interfaces befinden sich in der Domänenschicht, während ihre Implementierungen in der Infrastrukturschicht liegen. Die Anwendungsservices greifen auf die Interfaces zu und sind dadurch nicht direkt von einer konkreten Speichertechnologie abhängig.

Die aktuelle Speicherung erfolgt über In-Memory-Repositories. Dadurch können die fachlichen Abläufe unabhängig von einer konkreten Datenbank getestet werden.

**Hinweis:** `NotificationManagement` wird in dieser Übersicht nicht mit einem Service oder Repository aufgeführt, da dieser Bereich separat betrachtet wird und nicht Bestandteil des aktuellen MVP ist.

---

## 6. Implementierungsstrategie

### 6.1 Vorgehensweise

Die Implementierung von CityFeedback erfolgt schrittweise auf Grundlage der identifizierten Bounded Contexts und Domain Events. Dabei wird eine testgetriebene Entwicklung (Test-Driven Development, TDD) angewendet.

#### 1. Reihenfolge der Implementierung

Die Implementierung orientiert sich an den zentralen Ereignissen aus dem Event Storming. Als Ausgangspunkt wird die Registrierung eines Benutzers gewählt. Anschließend werden die Funktionen zur Erstellung und Verwaltung von Feedbacks umgesetzt.

Die geplante Reihenfolge lautet:

1. **UserRegistered:** Implementierung der Benutzerregistrierung und Benutzerverwaltung im Bounded Context `UserManagement`.
2. **FeedbackSubmitted:** Implementierung der Feedback-Erstellung und -Verwaltung im Bounded Context `FeedbackManagement`.
3. **FeedbackStatusChanged:** Erweiterung um die Verwaltung und Änderung des Bearbeitungsstatus.
4. **CommentCreated:** Implementierung der Kommentarfunktion für bestehende Feedbacks. Kommentare werden dabei als Entities innerhalb des `Feedback`-Aggregates verwaltet.

Die Benachrichtigungsfunktionen werden konzeptionell dem Bounded Context `NotificationManagement` zugeordnet, sind jedoch nicht Bestandteil des aktuellen MVP und werden zu einem späteren Zeitpunkt umgesetzt.

#### 2. Entwicklung von innen nach außen

Die Implementierung erfolgt innerhalb jedes Bounded Contexts von der Domäne in Richtung Infrastruktur und Anwendung.

Die Reihenfolge innerhalb eines Contexts ist:

1. **Value Objects und Aggregate Roots:** Zunächst werden die zentralen Domänenobjekte und ihre fachlichen Regeln (Invarianten) implementiert.
2. **Repository-Interfaces:** Anschließend werden die benötigten Repository-Schnittstellen in der Domänenschicht definiert.
3. **Repository-Implementierungen:** Für die erste Entwicklungsphase werden In-Memory-Implementierungen zur Speicherung der Objekte verwendet.
4. **Application Services:** Danach werden Anwendungsservices erstellt, welche die Use Cases koordinieren und die Domänenobjekte sowie Repositories verwenden.
5. **Schnittstellen und Benutzeroberfläche:** Die Anbindung der REST-Schnittstellen und des React-Frontends erfolgt auf Grundlage der implementierten Anwendungslogik.

Die konkrete Datenbankanbindung mit PostgreSQL wird in einem späteren Entwicklungsschritt ergänzt.

#### 3. Testgetriebene Entwicklung (TDD)

Die Entwicklung erfolgt nach dem Prinzip Test-Driven Development. Dabei wird vor der Implementierung einer Funktion zunächst ein entsprechender Test geschrieben.

Der Entwicklungszyklus besteht aus drei Schritten:

- **Red:** Ein Test wird geschrieben und schlägt zunächst fehl, da die Funktion noch nicht implementiert ist.
- **Green:** Die minimal notwendige Implementierung wird erstellt, sodass der Test erfolgreich durchläuft.
- **Refactor:** Anschließend wird der Code verbessert, ohne das bestehende Verhalten zu verändern.

Durch dieses Vorgehen werden die fachlichen Anforderungen frühzeitig überprüft und Fehler möglichst bereits während der Entwicklung erkannt.

#### 4. Modularität durch Bounded Contexts

CityFeedback wird als modularer Monolith umgesetzt. Die fachlichen Bereiche werden in eigenständige Bounded Contexts unterteilt:

- `UserManagement`: Registrierung, Anmeldung und Verwaltung von Benutzern.
- `FeedbackManagement`: Erstellung und Verwaltung von Feedbacks und Kategorien. Kommentare werden als Entities innerhalb des `Feedback`-Aggregates verwaltet.
- `NotificationManagement`: Konzeptionelle Verwaltung von Benachrichtigungen; Umsetzung außerhalb des aktuellen MVP.

Jeder Bounded Context besitzt eine eigene Paketstruktur und kapselt seine fachliche Logik.

Die Contexts greifen nicht direkt auf die internen Domänenobjekte anderer Contexts zu. Stattdessen werden Identifikatoren (z. B. `userId` oder `feedbackId`), definierte Schnittstellen und Domain Events zur Kommunikation verwendet.

Dadurch bleiben die einzelnen Module möglichst unabhängig voneinander und können getrennt weiterentwickelt werden.

#### 5. Testbarkeit und Abhängigkeitsrichtung

Die Domänenschicht wird unabhängig von technischen Frameworks wie Spring Boot gehalten. Dadurch können fachliche Regeln und Invarianten ohne den Start der gesamten Anwendung getestet werden.

Die Abhängigkeiten werden über Konstruktoren übergeben. Repository-Interfaces dienen dabei als Abstraktion gegenüber der konkreten Speicherung.

Die Abhängigkeitsrichtung folgt dem Prinzip, dass die Domäne keine Abhängigkeiten zur Application- oder Infrastrukturschicht besitzt. Die äußeren Schichten greifen auf die Domäne zu.

### 6.2 Paketstruktur

Die folgende Paketstruktur zeigt beispielhaft den Aufbau des Bounded Contexts `UserManagement`:

```text
com.cityfeedback
└── usermanagement
    ├── domain
    │   ├── model
    │   │   ├── User
    │   │   ├── EmailAddress
    │   │   ├── UserRole
    │   │   └── AccountStatus
    │   └── repository
    │       └── UserRepository
    │
    ├── application
    │   └── UserService
    │
    └── infrastructure
        └── persistence
            └── InMemoryUserRepository
```

Die anderen Bounded Contexts folgen demselben grundlegenden Aufbau. Zusätzliche Pakete, beispielsweise für REST-Controller und DTOs, werden entsprechend der jeweiligen technischen Verantwortung ergänzt.

Die Repository-Interfaces befinden sich in der Domänenschicht. Ihre konkreten Implementierungen liegen in der Infrastrukturschicht.

### 6.3 Beispiel: Domänenmodell im Code

Ein Beispiel für die Umsetzung eines Value Objects ist `EmailAddress`. Es kapselt die fachlichen Regeln für eine E-Mail-Adresse und stellt sicher, dass nur gültige und normalisierte Werte verwendet werden.

```java
public record EmailAddress(String value) {

   public EmailAddress {
      if (value == null || value.isBlank()) {
         throw new IllegalArgumentException(
                 "Email address must not be empty"
         );
      }

      value = value.trim().toLowerCase();

      if (!value.matches("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+$")) {
         throw new IllegalArgumentException(
                 "Invalid email address"
         );
      }
   }
}
```

Das Value Object übernimmt damit die Validierung und Normalisierung der E-Mail-Adresse. Die fachliche Regel ist direkt in der Domäne gekapselt und kann unabhängig von Spring Boot getestet werden.

Ein weiteres Beispiel ist das Aggregate Root `User`. Es verwaltet die Benutzerdaten und stellt Methoden zur Änderung des Benutzerzustands bereit. Dazu gehören beispielsweise die Aktivierung und Deaktivierung eines Benutzerkontos sowie die Änderung der Benutzerrolle.

### 6.4 Zusammenfassung

Die Implementierungsstrategie von CityFeedback basiert auf einer schrittweisen Entwicklung entlang der Bounded Contexts und Domain Events. Durch die Entwicklung von innen nach außen, den Einsatz von TDD und die Trennung der fachlichen Domäne von technischen Implementierungen werden Modularität und Testbarkeit sichergestellt.

Die Verwendung von Repository-Interfaces ermöglicht zunächst In-Memory-Implementierungen und später den Wechsel zu einer PostgreSQL-Datenbank, ohne die fachliche Logik grundlegend verändern zu müssen.
