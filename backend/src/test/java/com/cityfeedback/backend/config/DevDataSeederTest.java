package com.cityfeedback.backend.config;

import com.cityfeedback.backend.common.application.ports.DomainEventPublisher;
import com.cityfeedback.backend.feedbackmanagement.domain.model.FeedbackCategory;
import com.cityfeedback.backend.feedbackmanagement.domain.repositories.FeedbackCategoryRepository;
import com.cityfeedback.backend.feedbackmanagement.infrastructure.persistence.InMemoryFeedbackCategoryRepository;
import com.cityfeedback.backend.usermanagement.infrastructure.security.BCryptPasswordHasher;
import com.cityfeedback.backend.usermanagement.application.services.UserService;
import com.cityfeedback.backend.usermanagement.domain.exceptions.UserNotFoundException;
import com.cityfeedback.backend.usermanagement.domain.model.User;
import com.cityfeedback.backend.usermanagement.domain.repositories.UserRepository;
import com.cityfeedback.backend.usermanagement.domain.model.UserRole;
import com.cityfeedback.backend.usermanagement.infrastructure.persistence.InMemoryUserRepository;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.boot.CommandLineRunner;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.mock;

class DevDataSeederTest {

    private static final String ADMIN_EMAIL =
            "admin@cityfeedback.local";

    private static final String TEST_PASSWORD =
            "DevAdminTest123!";

    private UserService userService;

    private FeedbackCategoryRepository categoryRepository;

    private DevDataSeeder devDataSeeder;

    @BeforeEach
    void setUp() {
        UserRepository userRepository = new InMemoryUserRepository();

        DomainEventPublisher eventPublisher = mock(DomainEventPublisher.class);

        userService = new UserService(
                userRepository,
                new BCryptPasswordHasher(),
                eventPublisher
        );

        categoryRepository = new InMemoryFeedbackCategoryRepository();

        devDataSeeder = new DevDataSeeder(TEST_PASSWORD);
    }

    // --------------------------------------------------
    // Admin Seeder Tests
    // --------------------------------------------------

    @Test
    void shouldCreateAdminWhenAdminDoesNotExist() throws Exception {
        // Arrange
        CommandLineRunner runner =
                devDataSeeder.seedAdminData(userService);

        // Act
        runner.run();

        // Assert
        User admin = userService.findByEmail(ADMIN_EMAIL);

        assertNotNull(admin);
        assertEquals(UserRole.ADMIN, admin.getRole());
        assertEquals("Dev", admin.getFirstName());
        assertEquals("Admin", admin.getLastName());
    }

    @Test
    void shouldNotCreateDuplicateAdminWhenAdminAlreadyExists()
            throws Exception {
        // Arrange
        User existingAdmin = userService.registerCitizen(
                "Dev",
                "Admin",
                ADMIN_EMAIL,
                TEST_PASSWORD
        );

        userService.changeUserRole(
                existingAdmin.getId(),
                UserRole.ADMIN
        );

        CommandLineRunner runner =
                devDataSeeder.seedAdminData(userService);

        // Act
        runner.run();

        // Assert
        User admin = userService.findByEmail(ADMIN_EMAIL);

        assertEquals(existingAdmin.getId(), admin.getId());
        assertEquals(UserRole.ADMIN, admin.getRole());
    }

    @Test
    void shouldPromoteExistingUserToAdmin() throws Exception {
        // Arrange
        User existingUser = userService.registerCitizen(
                "Existing",
                "User",
                ADMIN_EMAIL,
                TEST_PASSWORD
        );

        assertEquals(UserRole.CITIZEN, existingUser.getRole());

        CommandLineRunner runner =
                devDataSeeder.seedAdminData(userService);

        // Act
        runner.run();

        // Assert
        User updatedUser = userService.findByEmail(ADMIN_EMAIL);

        assertEquals(existingUser.getId(), updatedUser.getId());
        assertEquals(UserRole.ADMIN, updatedUser.getRole());
    }

    @Test
    void shouldThrowExceptionWhenPasswordIsMissingAndAdminDoesNotExist() {
        // Arrange
        DevDataSeeder seederWithoutPassword =
                new DevDataSeeder(null);

        CommandLineRunner runner =
                seederWithoutPassword.seedAdminData(userService);

        // Act & Assert
        IllegalStateException exception = assertThrows(
                IllegalStateException.class,
                () -> runner.run()
        );

        assertEquals(
                "CITYFEEDBACK_DEV_ADMIN_PASSWORD is not configured.",
                exception.getMessage()
        );

        assertThrows(
                UserNotFoundException.class,
                () -> userService.findByEmail(ADMIN_EMAIL)
        );
    }

    // --------------------------------------------------
    // Category Seeder Tests
    // --------------------------------------------------

    @Test
    void shouldSeedEightDefaultCategories() throws Exception {
        // Arrange
        CommandLineRunner runner =
                devDataSeeder.seedCategoryData(categoryRepository);

        // Act
        runner.run();

        // Assert
        List<FeedbackCategory> categories =
                categoryRepository.findAll();

        assertEquals(8, categories.size());

        assertTrue(categories.stream()
                .allMatch(FeedbackCategory::isActive));

        assertTrue(categories.stream()
                .anyMatch(category ->
                        category.getName().equals("Straßen und Verkehr")));

        assertTrue(categories.stream()
                .anyMatch(category ->
                        category.getName().equals("Müll und Sauberkeit")));

        assertTrue(categories.stream()
                .anyMatch(category ->
                        category.getName().equals("Parks und Grünanlagen")));

        assertTrue(categories.stream()
                .anyMatch(category ->
                        category.getName().equals("Sonstiges")));
    }

    @Test
    void shouldNotCreateDuplicateCategoriesWhenExecutedTwice()
            throws Exception {
        // Arrange
        CommandLineRunner runner =
                devDataSeeder.seedCategoryData(categoryRepository);

        // Act
        runner.run();
        runner.run();

        // Assert
        assertEquals(8, categoryRepository.findAll().size());
    }

    @Test
    void shouldKeepExistingCategoriesWithoutCreatingDuplicates()
            throws Exception {
        // Arrange
        FeedbackCategory existingCategory = new FeedbackCategory(
                "Straßen und Verkehr",
                "Meine eigene Beschreibung"
        );

        categoryRepository.save(existingCategory);

        CommandLineRunner runner =
                devDataSeeder.seedCategoryData(categoryRepository);

        // Act
        runner.run();

        // Assert
        List<FeedbackCategory> categories =
                categoryRepository.findAll();

        assertEquals(8, categories.size());

        FeedbackCategory savedCategory = categoryRepository
                .findById(existingCategory.getCategoryId())
                .orElseThrow();

        assertEquals(
                "Straßen und Verkehr",
                savedCategory.getName()
        );

        assertEquals(
                "Meine eigene Beschreibung",
                savedCategory.getDescription()
        );
    }
}
