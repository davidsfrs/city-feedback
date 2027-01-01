package com.cityfeedback.backend.feedbackmanagement.domain;

import static org.junit.jupiter.api.Assertions.*;

import com.cityfeedback.backend.feedbackmanagement.domain.exceptions.InactiveCategoryException;
import com.cityfeedback.backend.feedbackmanagement.domain.model.FeedbackCategory;
import org.junit.jupiter.api.Test;

class FeedbackCategoryTest {

    @Test
    void shouldCreateCategoryWithValidData() {
        // Arrange
        String name = "Infrastructure";
        String description = "Feedback about roads and public infrastructure";

        // Act
        FeedbackCategory category = new FeedbackCategory(name, description);

        // Assert
        assertEquals(name, category.getName());
        assertEquals(description, category.getDescription());
    }

    @Test
    void shouldGenerateCategoryId() {
        // Arrange & Act
        FeedbackCategory category =
                new FeedbackCategory("Infrastructure", "Feedback about roads and public infrastructure");

        // Assert
        assertNotNull(category.getCategoryId());
    }

    @Test
    void shouldGenerateUniqueCategoryIds() {
        // Arrange & Act
        FeedbackCategory firstCategory =
                new FeedbackCategory("Infrastructure", "Feedback about roads and public infrastructure");

        FeedbackCategory secondCategory = new FeedbackCategory("Environment", "Feedback about environmental issues");

        // Assert
        assertNotEquals(firstCategory.getCategoryId(), secondCategory.getCategoryId());
    }

    @Test
    void shouldRejectNullName() {
        // Arrange
        String name = null;
        String description = "Feedback about infrastructure";

        // Act & Assert
        assertThrows(IllegalArgumentException.class, () -> new FeedbackCategory(name, description));
    }

    @Test
    void shouldRejectEmptyName() {
        // Arrange
        String name = "";
        String description = "Feedback about infrastructure";

        // Act & Assert
        assertThrows(IllegalArgumentException.class, () -> new FeedbackCategory(name, description));
    }

    @Test
    void shouldRejectBlankName() {
        // Arrange
        String name = "   ";
        String description = "Feedback about infrastructure";

        // Act & Assert
        assertThrows(IllegalArgumentException.class, () -> new FeedbackCategory(name, description));
    }

    @Test
    void shouldRejectNullDescription() {
        // Arrange
        String name = "Infrastructure";
        String description = null;

        // Act & Assert
        assertThrows(IllegalArgumentException.class, () -> new FeedbackCategory(name, description));
    }

    @Test
    void shouldRejectEmptyDescription() {
        // Arrange
        String name = "Infrastructure";
        String description = "";

        // Act & Assert
        assertThrows(IllegalArgumentException.class, () -> new FeedbackCategory(name, description));
    }

    @Test
    void shouldRejectBlankDescription() {
        // Arrange
        String name = "Infrastructure";
        String description = "   ";

        // Act & Assert
        assertThrows(IllegalArgumentException.class, () -> new FeedbackCategory(name, description));
    }

    @Test
    void shouldCreateCategoryAsActive() {
        // Arrange & Act
        FeedbackCategory category =
                new FeedbackCategory("Infrastructure", "Feedback about roads and public infrastructure");

        // Assert
        assertTrue(category.isActive());
    }

    @Test
    void shouldDeactivateCategory() {
        // Arrange
        FeedbackCategory category =
                new FeedbackCategory("Infrastructure", "Feedback about roads and public infrastructure");

        // Act
        category.deactivate();

        // Assert
        assertFalse(category.isActive());
    }

    @Test
    void shouldReactivateCategory() {
        // Arrange
        FeedbackCategory category =
                new FeedbackCategory("Infrastructure", "Feedback about roads and public infrastructure");

        category.deactivate();

        // Act
        category.activate();

        // Assert
        assertTrue(category.isActive());
    }

    @Test
    void shouldAllowActiveCategoryForNewFeedback() {
        // Arrange
        FeedbackCategory category = new FeedbackCategory("Infrastructure", "Feedback about infrastructure");

        // Act & Assert
        assertDoesNotThrow(category::validateUsableForNewFeedback);
    }

    @Test
    void shouldRejectInactiveCategoryForNewFeedback() {
        // Arrange
        FeedbackCategory category = new FeedbackCategory("Infrastructure", "Feedback about infrastructure");

        category.deactivate();

        // Act & Assert
        assertThrows(InactiveCategoryException.class, category::validateUsableForNewFeedback);
    }

    @Test
    void shouldTrimWhitespaceFromCategoryName() {
        // Arrange & Act
        FeedbackCategory category = new FeedbackCategory("  Infrastructure  ", "Feedback about roads");

        // Assert
        assertEquals("Infrastructure", category.getName());
    }

    @Test
    void shouldTrimWhitespaceFromCategoryDescription() {
        // Arrange & Act
        FeedbackCategory category = new FeedbackCategory("Infrastructure", "  Feedback about roads  ");

        // Assert
        assertEquals("Feedback about roads", category.getDescription());
    }

    @Test
    void shouldUpdateNameAndDescription() {
        FeedbackCategory category = new FeedbackCategory("Alte Kategorie", "Alte Beschreibung");

        category.updateDetails(" Neue Kategorie ", " Neue Beschreibung ");

        assertEquals("Neue Kategorie", category.getName());
        assertEquals("Neue Beschreibung", category.getDescription());
    }

    @Test
    void shouldAcceptNameWithExactly100Characters() {
        String name = "A".repeat(100);

        FeedbackCategory category = new FeedbackCategory(name, "Valid description");

        assertEquals(name, category.getName());
    }

    @Test
    void shouldRejectNameWithMoreThan100Characters() {
        String name = "A".repeat(101);

        assertThrows(IllegalArgumentException.class, () -> new FeedbackCategory(name, "Valid description"));
    }

    @Test
    void shouldAcceptDescriptionWithExactly500Characters() {
        String description = "A".repeat(500);

        FeedbackCategory category = new FeedbackCategory("Infrastructure", description);

        assertEquals(description, category.getDescription());
    }

    @Test
    void shouldRejectDescriptionWithMoreThan500Characters() {
        String description = "A".repeat(501);

        assertThrows(IllegalArgumentException.class, () -> new FeedbackCategory("Infrastructure", description));
    }

    @Test
    void shouldCreateUpdatedCopyWithoutMutatingOriginal() {
        FeedbackCategory original = new FeedbackCategory("Infrastructure", "Original description");
        original.deactivate();

        FeedbackCategory updated = original.withUpdatedDetails(" Environment ", " Updated description ", true);

        assertNotSame(original, updated);
        assertEquals(original.getCategoryId(), updated.getCategoryId());

        assertEquals("Environment", updated.getName());
        assertEquals("Updated description", updated.getDescription());
        assertTrue(updated.isActive());

        assertEquals("Infrastructure", original.getName());
        assertEquals("Original description", original.getDescription());
        assertFalse(original.isActive());
    }
}
