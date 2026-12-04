
package com.cityfeedback.backend.config;

import com.cityfeedback.backend.feedbackmanagement.domain.FeedbackCategory;
import com.cityfeedback.backend.feedbackmanagement.domain.FeedbackCategoryRepository;
import com.cityfeedback.backend.usermanagement.application.UserService;
import com.cityfeedback.backend.usermanagement.domain.User;
import com.cityfeedback.backend.usermanagement.domain.UserRole;
import com.cityfeedback.backend.usermanagement.application.exception.UserNotFoundException;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.annotation.DirtiesContext;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
@ActiveProfiles("test")
@DirtiesContext(classMode = DirtiesContext.ClassMode.BEFORE_EACH_TEST_METHOD)
class DevDataSeederTest {

    private static final String ADMIN_EMAIL =
            "admin@cityfeedback.local";

    private static final String TEST_PASSWORD =
            "DevAdminTest123!";

    @Autowired
    private UserService userService;

    @Autowired
    private FeedbackCategoryRepository categoryRepository;

    private DevDataSeeder devDataSeeder;

    @BeforeEach
    void setUp() {
        devDataSeeder = new DevDataSeeder();

        ReflectionTestUtils.setField(
                devDataSeeder,
                "adminPassword",
                TEST_PASSWORD
        );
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
        ReflectionTestUtils.setField(
                devDataSeeder,
                "adminPassword",
                null
        );

        CommandLineRunner runner =
                devDataSeeder.seedAdminData(userService);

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
