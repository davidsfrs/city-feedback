# Übung 7 – Funktionale Programmierkonzepte in der Projektentwicklung

## Inhaltsverzeichnis

1. [Analyse des eigenen Codes](#1-analyse-des-eigenen-codes)
   - [1.1 DevDataSeeder: Initialisierung der Standardkategorien](#11-devdataseeder-initialisierung-der-standardkategorien)
   - [1.2 CustomUserDetails: Ermittlung der Benutzerrolle](#12-customuserdetails-ermittlung-der-benutzerrolle)
   - [1.3 CategoryControllerTest: Prüfung vorhandener Kategorien](#13-categorycontrollertest-prüfung-vorhandener-kategorien)
2. [Implementierung funktionaler Konzepte](#2-implementierung-funktionaler-konzepte)
3. [Collection Processing](#3-collection-processing)
4. [Reflexion](#5-reflexion)

## 1. Analyse des eigenen Codes

Im Rahmen der Analyse wurde das Backend auf Stellen untersucht, an denen sich imperative Verarbeitungsschritte durch funktionale Konzepte ausdrücken lassen. 
Dabei wurden sowohl neu überarbeitete Stellen als auch eine bewusst nicht refaktorierte Stelle betrachtet.

### 1.1 DevDataSeeder: Initialisierung der Standardkategorien

**Datei:** `backend/src/main/java/com/cityfeedback/backend/config/DevDataSeeder.java`  
**Methode:** `initializeDefaultCategories(...)`

**Aktueller Code vor der Überarbeitung:**

```java
for (FeedbackCategory category : defaultCategories) {
    boolean alreadyExists = categoryRepository.findAll()
            .stream()
            .anyMatch(existing ->
                    existing.getName().equalsIgnoreCase(category.getName())
            );

    if (!alreadyExists) {
        categoryRepository.save(category);
    }
}
```

Die Methode durchlief die Standardkategorien mit einer Schleife. Für jede Kategorie wurde erneut `findAll()` aufgerufen und anschließend mit `anyMatch()` geprüft, ob der Name bereits existiert. Dadurch wurde die Repository-Abfrage innerhalb der Schleife wiederholt.

**Geplante und umgesetzte Überarbeitung:**

```java
Set<String> existingCategoryNames = categoryRepository.findAll()
        .stream()
        .map(category -> category.getName().toLowerCase(Locale.ROOT))
        .collect(Collectors.toSet());

defaultCategories.stream()
        .filter(category -> !existingCategoryNames.contains(
                category.getName().toLowerCase(Locale.ROOT)
        ))
        .forEach(categoryRepository::save);
```

Die vorhandenen Kategorien werden nun einmalig geladen. Ihre Namen werden mit `map()` normalisiert und in einem `Set` gesammelt. Anschließend filtert ein Stream die Standardkategorien heraus, die noch nicht vorhanden sind. Die Speicherung erfolgt über die Method Reference `categoryRepository::save`.

**Erwartete Verbesserungen:**

Die Repository-Abfrage wird nur noch einmal ausgeführt, statt innerhalb jeder Schleifeniteration. Die Verarbeitung ist in einzelne Schritte aufgeteilt: Ermitteln, Normalisieren, Filtern und Speichern. Der Code beschreibt damit stärker das gewünschte Ergebnis als die einzelnen Kontrollschritte.

### 1.2 CustomUserDetails: Ermittlung der Benutzerrolle

**Datei:** `backend/src/main/java/com/cityfeedback/backend/usermanagement/infrastructure/security/CustomUserDetails.java`  
**Methode:** `getUserRole()`

**Aktueller Code vor der Überarbeitung:**

```java
Set<UserRole> roles = EnumSet.noneOf(UserRole.class);

for (GrantedAuthority authority : getAuthorities()) {
    for (UserRole role : UserRole.values()) {
        if (authority.getAuthority().equals("ROLE_" + role.name())) {
            roles.add(role);
        }
    }
}
```

Die ursprüngliche Implementierung verwendete zwei verschachtelte Schleifen, um die vorhandenen Authorities mit den definierten Benutzerrollen abzugleichen.

**Geplante und umgesetzte Überarbeitung:**

```java
Set<UserRole> roles = Arrays.stream(UserRole.values())
        .filter(role -> getAuthorities().stream()
                .anyMatch(authority ->
                        authority.getAuthority().equals("ROLE_" + role.name())
                ))
        .collect(Collectors.toSet());
```

Die möglichen Rollen werden mit `Arrays.stream()` verarbeitet. `filter()` behält nur Rollen, für die eine passende Authority gefunden wird. `anyMatch()` beendet die Suche innerhalb der Authorities, sobald eine Übereinstimmung vorliegt. Das Ergebnis wird mit `Collectors.toSet()` gesammelt. Die bestehende Prüfung, dass genau eine erkannte Rolle vorhanden sein muss, bleibt unverändert.

**Erwartete Verbesserungen:**

Die Rollenprüfung ist deklarativer aufgebaut und benötigt keine expliziten verschachtelten Schleifen mehr. Die fachliche Regel – genau eine erkannte Rolle – bleibt weiterhin klar an einer separaten Stelle der Methode sichtbar.

### 1.3 CategoryControllerTest: Prüfung vorhandener Kategorien

**Datei:** `backend/src/test/java/com/cityfeedback/backend/feedbackmanagement/presentation/CategoryControllerTest.java`  
**Methode:** `containsCategory(...)`

**Aktueller Code:**

```java
private boolean containsCategory(JsonNode categories, String name) {
    for (JsonNode category : categories) {
        if (name.equals(category.path("name").asText())) {
            return true;
        }
    }

    return false;
}
```

Die Hilfsmethode durchsucht eine JSON-Liste mit einer Schleife und gibt beim ersten passenden Namen `true` zurück.

**Mögliche funktionale Überarbeitung:**

```java
return StreamSupport.stream(categories.spliterator(), false)
        .anyMatch(category ->
                name.equals(category.path("name").asText())
        );
```

**Erwartete Verbesserungen und Entscheidung:**

`anyMatch()` würde die Existenzprüfung deklarativ ausdrücken und die Suche ebenfalls beim ersten Treffer beenden. Diese Änderung wurde bewusst nicht übernommen: Für die einfache Test-Hilfsmethode müsste zusätzlich `StreamSupport` eingeführt werden. Dadurch würde der Code nicht eindeutig einfacher oder lesbarer als die bestehende Schleife. Die Stelle wurde daher als mögliches Refactoring analysiert, aber nicht geändert.

## 2. Implementierung funktionaler Konzepte

Die beiden ausgewählten Refactorings wurden in `DevDataSeeder` und `CustomUserDetails` umgesetzt. Dabei kamen folgende Java-Konzepte zum Einsatz:

| Konzept | Verwendung in CityFeedback |
|---|---|
| Stream API | Verarbeitung der Rollen und Standardkategorien über Streams |
| `filter()` | Auswahl noch nicht vorhandener Kategorien und erkannter Benutzerrollen |
| `map()` | Normalisierung der Kategorienamen für den Mengenvergleich |
| `anyMatch()` | Prüfung, ob eine passende Benutzerrolle vorhanden ist |
| Method References | Speicherung mit `categoryRepository::save` sowie DTO-Abbildung mit `CategoryResponse::from` |
| `Collectors.toSet()` | Sammlung normalisierter Kategorienamen und erkannter Rollen |
| `Optional<T>` | Bereits vorhandene Verwendung mit `orElseThrow()` in `UserService` und `CategoryService` |

Die DDD-Paketstruktur des Projekts blieb bei den Änderungen erhalten. Die funktionalen Ausdrücke befinden sich weiterhin in den Klassen, die für die jeweiligen Aufgaben verantwortlich sind.

## 3. Collection Processing

Die Aufgabenstellung verlangt mindestens zwei komplexere Collection-Operationen. In CityFeedback werden Transformation/Mapping und Aggregation eingesetzt; zusätzlich kommt Filtering zum Einsatz.

**Filtering:** In `DevDataSeeder.initializeDefaultCategories()` werden bereits vorhandene Kategorien aus der Liste der Standardkategorien herausgefiltert. In `CustomUserDetails.getUserRole()` werden nur Rollen berücksichtigt, zu denen eine passende Authority existiert.

**Transformation/Mapping:** In `DevDataSeeder` werden die Kategorienamen mit `map()` in eine normalisierte Form überführt. Die anschließende Sammlung mit `collect(Collectors.toSet())` aggregiert die Namen in einer Menge, die für den späteren Vergleich verwendet wird. Zusätzlich werden in `CategoryController` die Domänenobjekte mit `CategoryResponse::from` in API-Response-Objekte transformiert:

```java
return categoryService.getActiveCategories()
        .stream()
        .map(CategoryResponse::from)
        .toList();
```

Die Collection-Verarbeitung ist damit in bestehende fachliche Abläufe integriert und wird nicht nur als isoliertes Beispiel verwendet.

## 5. Reflexion

Die Anwendung funktionaler Konzepte hat vor allem dort einen Mehrwert, wo Collections gefiltert, transformiert oder auf das Vorhandensein bestimmter Elemente geprüft werden. Durch `filter()`, `map()` und `anyMatch()` wird der Zweck der Verarbeitung häufig direkter sichtbar als bei verschachtelten Schleifen und zusätzlichen Hilfsvariablen. Besonders bei der Initialisierung der Standardkategorien war die Änderung sinnvoll: Die vorhandenen Kategorien werden nur einmal aus dem Repository geladen. Dadurch entfällt die wiederholte Abfrage innerhalb der Schleife. Method References wie `categoryRepository::save` verkürzen außerdem einfache Weitergaben von Elementen an eine Methode.

Funktionaler Code ist allerdings nicht automatisch verständlicher oder schneller. Bei komplexen Stream-Ketten kann es schwieriger werden, den Ablauf nachzuvollziehen. Auch das Debugging kann ungewohnter sein als bei einer klassischen Schleife. Die untersuchte Hilfsmethode `containsCategory()` zeigt diesen Nachteil: Eine Umstellung auf `StreamSupport` und `anyMatch()` wäre zwar möglich, würde den einfachen Testcode aber nicht klarer machen. Deshalb wurde diese Änderung bewusst nicht umgesetzt. Bei Stream-Operationen sollte außerdem berücksichtigt werden, wie viele Elemente verarbeitet werden und ob zusätzliche Zwischensammlungen notwendig sind.

Als Technologie wurde Java mit der Stream API und den funktionalen Methoden der Collections verwendet. Ein LLM unterstützte die Analyse geeigneter Code-Stellen und lieferte Vorschläge für mögliche Refactorings. Die Vorschläge wurden nicht ungeprüft übernommen. Stattdessen wurden sie mit der bestehenden DDD-Struktur und der tatsächlichen Aufgabenstellung abgeglichen. Die Änderungen wurden schrittweise umgesetzt und anschließend mit den vorhandenen Maven-Tests überprüft. Bei `CustomUserDetails` war zusätzlich wichtig, dass die Stream-Variante die bestehende Autorisierungsregel nicht verändert: Die Prüfung auf genau eine erkannte Rolle bleibt ausdrücklich bestehen. Eine kompaktere Syntax darf fachliche Sicherheitsprüfungen nicht unbeabsichtigt abschwächen.

Insgesamt hat die Übung gezeigt, dass funktionale Konzepte besonders bei klar umrissenen Collection-Operationen hilfreich sind. Entscheidend ist jedoch nicht, möglichst viele Schleifen durch Streams zu ersetzen. Eine funktionale Lösung sollte nur dann gewählt werden, wenn sie die Absicht des Codes deutlicher ausdrückt, die Lesbarkeit verbessert oder unnötige Arbeit vermeidet. Die Kombination aus funktionalen Operationen, gezielten Method References und `Optional<T>` bietet in Java eine praktikable Möglichkeit, solche Stellen kompakt und nachvollziehbar zu gestalten.
