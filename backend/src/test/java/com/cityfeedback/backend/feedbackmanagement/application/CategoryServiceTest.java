package com.cityfeedback.backend.feedbackmanagement.application;

import static org.junit.jupiter.api.Assertions.*;

import com.cityfeedback.backend.feedbackmanagement.application.commands.ActivateCategoryCommand;
import com.cityfeedback.backend.feedbackmanagement.application.commands.CreateCategoryCommand;
import com.cityfeedback.backend.feedbackmanagement.application.commands.DeactivateCategoryCommand;
import com.cityfeedback.backend.feedbackmanagement.application.commands.UpdateCategoryCommand;
import com.cityfeedback.backend.feedbackmanagement.application.exceptions.CategoryNotFoundException;
import com.cityfeedback.backend.feedbackmanagement.application.services.CategoryService;
import com.cityfeedback.backend.feedbackmanagement.domain.exceptions.DuplicateCategoryNameException;
import com.cityfeedback.backend.feedbackmanagement.domain.model.FeedbackCategory;
import com.cityfeedback.backend.feedbackmanagement.domain.repositories.FeedbackCategoryRepository;
import com.cityfeedback.backend.feedbackmanagement.infrastructure.persistence.InMemoryFeedbackCategoryRepository;
import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.*;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class CategoryServiceTest {

    private CategoryService categoryService;
    private FeedbackCategoryRepository categoryRepository;

    @BeforeEach
    void setUp() {
        categoryRepository = new InMemoryFeedbackCategoryRepository();
        categoryService = new CategoryService(categoryRepository);
    }

    @Test
    void shouldCreateCategory() {
        // Arrange
        String name = "Infrastructure";
        String description = "Feedback about roads";

        // Act
        FeedbackCategory category = categoryService.createCategory(new CreateCategoryCommand(name, description));

        // Assert
        assertNotNull(category);
        assertEquals(name, category.getName());
        assertEquals(description, category.getDescription());
        assertNotNull(category.getCategoryId());
    }

    @Test
    void shouldPersistCreatedCategory() {
        // Arrange
        String name = "Infrastructure";
        String description = "Feedback about roads";

        // Act
        FeedbackCategory category = categoryService.createCategory(new CreateCategoryCommand(name, description));

        // Assert
        assertTrue(categoryRepository.findById(category.getCategoryId()).isPresent());
    }

    @Test
    void shouldRejectInvalidCategoryData() {
        // Arrange
        String name = "";
        String description = "Feedback about roads";

        // Act & Assert
        assertThrows(
                IllegalArgumentException.class,
                () -> categoryService.createCategory(new CreateCategoryCommand(name, description)));
    }

    @Test
    void shouldGetCategoryById() {
        // Arrange
        FeedbackCategory category = new FeedbackCategory("Infrastructure", "Feedback about roads");

        categoryRepository.save(category);

        // Act
        FeedbackCategory result = categoryService.getCategoryById(category.getCategoryId());

        // Assert
        assertEquals(category.getCategoryId(), result.getCategoryId());
        assertEquals(category.getName(), result.getName());
        assertEquals(category.getDescription(), result.getDescription());
    }

    @Test
    void shouldThrowWhenCategoryDoesNotExist() {
        // Arrange
        UUID unknownId = UUID.randomUUID();

        // Act & Assert
        assertThrows(CategoryNotFoundException.class, () -> categoryService.getCategoryById(unknownId));
    }

    @Test
    void shouldGetAllCategories() {
        // Arrange
        FeedbackCategory firstCategory = new FeedbackCategory("Infrastructure", "Feedback about roads");

        FeedbackCategory secondCategory = new FeedbackCategory("Environment", "Feedback about environmental issues");

        categoryRepository.save(firstCategory);
        categoryRepository.save(secondCategory);

        // Act
        List<FeedbackCategory> categories = categoryService.getAllCategories();

        // Assert
        assertEquals(2, categories.size());
        assertTrue(categories.contains(firstCategory));
        assertTrue(categories.contains(secondCategory));
    }

    @Test
    void shouldDeactivateCategory() {
        // Arrange
        FeedbackCategory category = new FeedbackCategory("Infrastructure", "Feedback about roads");

        categoryRepository.save(category);

        // Act
        categoryService.deactivateCategory(new DeactivateCategoryCommand(category.getCategoryId()));

        // Assert
        FeedbackCategory updatedCategory =
                categoryRepository.findById(category.getCategoryId()).orElseThrow();

        assertFalse(updatedCategory.isActive());
    }

    @Test
    void shouldReactivateCategory() {
        // Arrange
        FeedbackCategory category = new FeedbackCategory("Infrastructure", "Feedback about roads");

        category.deactivate();
        categoryRepository.save(category);

        // Act
        categoryService.activateCategory(new ActivateCategoryCommand(category.getCategoryId()));

        // Assert
        FeedbackCategory updatedCategory =
                categoryRepository.findById(category.getCategoryId()).orElseThrow();

        assertTrue(updatedCategory.isActive());
    }

    @Test
    void shouldRejectDeactivationOfUnknownCategory() {
        // Arrange
        UUID unknownId = UUID.randomUUID();

        // Act & Assert
        assertThrows(
                CategoryNotFoundException.class,
                () -> categoryService.deactivateCategory(new DeactivateCategoryCommand(unknownId)));
    }

    @Test
    void shouldReturnOnlyActiveCategories() {
        // Arrange
        FeedbackCategoryRepository repository = new InMemoryFeedbackCategoryRepository();

        CategoryService service = new CategoryService(repository);

        FeedbackCategory activeCategory = new FeedbackCategory("Infrastructure", "Feedback about roads");

        FeedbackCategory inactiveCategory = new FeedbackCategory("Environment", "Feedback about environmental issues");

        inactiveCategory.deactivate();

        repository.save(activeCategory);
        repository.save(inactiveCategory);

        // Act
        List<FeedbackCategory> result = service.getActiveCategories();

        // Assert
        assertEquals(1, result.size());
        assertEquals("Infrastructure", result.get(0).getName());
    }

    @Test
    void shouldReturnAllCategoriesIncludingInactiveOnes() {
        // Arrange
        FeedbackCategoryRepository repository = new InMemoryFeedbackCategoryRepository();

        CategoryService service = new CategoryService(repository);

        FeedbackCategory active = new FeedbackCategory("Infrastructure", "Feedback about roads");

        FeedbackCategory inactive = new FeedbackCategory("Environment", "Environmental issues");

        inactive.deactivate();

        repository.save(active);
        repository.save(inactive);

        // Act
        List<FeedbackCategory> result = service.getAllCategories();

        // Assert
        assertEquals(2, result.size());
    }

    @Test
    void shouldUpdateCategory() {
        FeedbackCategory category = new FeedbackCategory("Alte Kategorie", "Alte Beschreibung");
        categoryRepository.save(category);

        FeedbackCategory updated = categoryService.updateCategory(
                new UpdateCategoryCommand(category.getCategoryId(), "Neue Kategorie", "Neue Beschreibung", false));

        // Rückgabewert des Service prüfen
        assertEquals("Neue Kategorie", updated.getName());
        assertEquals("Neue Beschreibung", updated.getDescription());
        assertFalse(updated.isActive());

        // Gespeicherten Zustand im Repository prüfen
        FeedbackCategory persisted =
                categoryRepository.findById(category.getCategoryId()).orElseThrow();

        assertEquals("Neue Kategorie", persisted.getName());
        assertEquals("Neue Beschreibung", persisted.getDescription());
        assertFalse(persisted.isActive());
    }

    @Test
    void shouldRejectUpdateWhenCategoryNameAlreadyExists() {
        // Arrange
        FeedbackCategory categoryToUpdate = new FeedbackCategory("Infrastructure", "Original description");

        FeedbackCategory existingCategory = new FeedbackCategory("Environment", "Existing description");

        categoryRepository.save(categoryToUpdate);
        categoryRepository.save(existingCategory);

        // Act & Assert
        assertThrows(
                DuplicateCategoryNameException.class,
                () -> categoryService.updateCategory(new UpdateCategoryCommand(
                        categoryToUpdate.getCategoryId(), "Environment", "Changed description", false)));

        // Verify that the original category remains unchanged
        FeedbackCategory persistedCategory =
                categoryRepository.findById(categoryToUpdate.getCategoryId()).orElseThrow();

        assertEquals("Infrastructure", persistedCategory.getName());
        assertEquals("Original description", persistedCategory.getDescription());
        assertTrue(persistedCategory.isActive());
    }

    @Test
    void shouldKeepOriginalCategoryUnchangedWhenUpdateFailsAfterNameNormalization() {
        // Arrange
        FeedbackCategory categoryToUpdate = new FeedbackCategory("Infrastructure", "Original description");

        FeedbackCategory existingCategory = new FeedbackCategory("Environment", "Existing description");

        categoryRepository.save(categoryToUpdate);
        categoryRepository.save(existingCategory);

        // Act & Assert
        assertThrows(
                DuplicateCategoryNameException.class,
                () -> categoryService.updateCategory(new UpdateCategoryCommand(
                        categoryToUpdate.getCategoryId(), " Environment ", "Changed description", false)));

        // Assert: Original category must remain unchanged
        FeedbackCategory persistedCategory =
                categoryRepository.findById(categoryToUpdate.getCategoryId()).orElseThrow();

        assertEquals("Infrastructure", persistedCategory.getName());
        assertEquals("Original description", persistedCategory.getDescription());
        assertTrue(persistedCategory.isActive());

        // Assert: Existing category must also remain unchanged
        FeedbackCategory persistedExistingCategory =
                categoryRepository.findById(existingCategory.getCategoryId()).orElseThrow();

        assertEquals("Environment", persistedExistingCategory.getName());
        assertEquals("Existing description", persistedExistingCategory.getDescription());
        assertTrue(persistedExistingCategory.isActive());
    }

    @Test
    void shouldKeepOriginalCategoriesUnchangedWhenConcurrentUpdatesUseSameName() throws Exception {
        // Arrange
        InMemoryFeedbackCategoryRepository delegate = new InMemoryFeedbackCategoryRepository();

        FeedbackCategory first = new FeedbackCategory("Infrastructure", "Original description");
        FeedbackCategory second = new FeedbackCategory("Environment", "Original description");

        delegate.save(first);
        delegate.save(second);

        CyclicBarrier barrier = new CyclicBarrier(2);

        FeedbackCategoryRepository repository = new FeedbackCategoryRepository() {
            @Override
            public void save(FeedbackCategory category) {
                delegate.save(category);
            }

            @Override
            public Optional<FeedbackCategory> findById(UUID id) {
                return delegate.findById(id);
            }

            @Override
            public List<FeedbackCategory> findAll() {
                return delegate.findAll();
            }

            @Override
            public boolean existsByNameForAnotherCategory(String name, UUID categoryId) {
                boolean exists = delegate.existsByNameForAnotherCategory(name, categoryId);

                try {
                    barrier.await(5, TimeUnit.SECONDS);
                } catch (InterruptedException exception) {
                    Thread.currentThread().interrupt();
                    throw new IllegalStateException(exception);
                } catch (BrokenBarrierException | TimeoutException exception) {
                    throw new IllegalStateException(exception);
                }

                return exists;
            }
        };

        CategoryService service = new CategoryService(repository);
        ExecutorService executor = Executors.newFixedThreadPool(2);

        try {
            // Act
            Future<Boolean> firstUpdate = executor.submit(() -> {
                try {
                    service.updateCategory(
                            new UpdateCategoryCommand(first.getCategoryId(), "Shared", "Updated description", null));
                    return true;
                } catch (DuplicateCategoryNameException expected) {
                    return false;
                }
            });

            Future<Boolean> secondUpdate = executor.submit(() -> {
                try {
                    service.updateCategory(
                            new UpdateCategoryCommand(second.getCategoryId(), "Shared", "Updated description", null));
                    return true;
                } catch (DuplicateCategoryNameException expected) {
                    return false;
                }
            });

            // Assert: Exactly one update must succeed
            assertEquals(1, (firstUpdate.get() ? 1 : 0) + (secondUpdate.get() ? 1 : 0));

        } finally {
            executor.shutdownNow();
        }

        // Assert: No duplicate names and the losing update must not mutate its original category
        List<FeedbackCategory> persistedCategories = delegate.findAll();

        assertEquals(
                1,
                persistedCategories.stream()
                        .filter(category -> category.getName().equals("Shared"))
                        .count());

        assertEquals(
                1,
                persistedCategories.stream()
                        .filter(category -> category.getName().equals("Infrastructure")
                                || category.getName().equals("Environment"))
                        .count());
    }
}
