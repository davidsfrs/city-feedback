package com.cityfeedback.backend.config;

import com.cityfeedback.backend.feedbackmanagement.domain.FeedbackCategory;
import com.cityfeedback.backend.feedbackmanagement.domain.FeedbackCategoryRepository;
import com.cityfeedback.backend.usermanagement.application.UserService;
import com.cityfeedback.backend.usermanagement.application.exception.UserNotFoundException;
import com.cityfeedback.backend.usermanagement.domain.User;
import com.cityfeedback.backend.usermanagement.domain.UserRole;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.boot.CommandLineRunner;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.*;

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
        userService = mock(UserService.class);
        categoryRepository = new InMemoryTestCategoryRepository();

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
        UUID adminId = UUID.randomUUID();
        User admin = mock(User.class);

        when(userService.findByEmail(ADMIN_EMAIL))
                .thenThrow(new UserNotFoundException());

        when(userService.registerCitizen(
                "Dev",
                "Admin",
                ADMIN_EMAIL,
                TEST_PASSWORD
        )).thenReturn(admin);

        when(admin.getId()).thenReturn(adminId);

        CommandLineRunner runner =
                devDataSeeder.seedAdminData(userService);

        runner.run();

        verify(userService).registerCitizen(
                "Dev",
                "Admin",
                ADMIN_EMAIL,
                TEST_PASSWORD
        );

        verify(userService).changeUserRole(
                adminId,
                UserRole.ADMIN
        );
    }

    @Test
    void shouldNotCreateDuplicateAdminWhenAdminAlreadyExists()
            throws Exception {

        User existingAdmin = mock(User.class);

        when(existingAdmin.getRole()).thenReturn(UserRole.ADMIN);
        when(userService.findByEmail(ADMIN_EMAIL))
                .thenReturn(existingAdmin);

        CommandLineRunner runner =
                devDataSeeder.seedAdminData(userService);

        runner.run();

        verify(userService, never()).registerCitizen(
                anyString(),
                anyString(),
                anyString(),
                anyString()
        );

        verify(userService, never()).changeUserRole(
                any(),
                any()
        );
    }

    @Test
    void shouldPromoteExistingUserToAdmin() throws Exception {
        UUID userId = UUID.randomUUID();
        User existingUser = mock(User.class);

        when(existingUser.getId()).thenReturn(userId);
        when(existingUser.getRole()).thenReturn(UserRole.CITIZEN);
        when(userService.findByEmail(ADMIN_EMAIL))
                .thenReturn(existingUser);

        CommandLineRunner runner =
                devDataSeeder.seedAdminData(userService);

        runner.run();

        verify(userService).changeUserRole(
                userId,
                UserRole.ADMIN
        );

        verify(userService, never()).registerCitizen(
                anyString(),
                anyString(),
                anyString(),
                anyString()
        );
    }

    @Test
    void shouldThrowExceptionWhenPasswordIsMissingAndAdminDoesNotExist()
            throws Exception {

        ReflectionTestUtils.setField(
                devDataSeeder,
                "adminPassword",
                null
        );

        when(userService.findByEmail(ADMIN_EMAIL))
                .thenThrow(new UserNotFoundException());

        CommandLineRunner runner =
                devDataSeeder.seedAdminData(userService);

        IllegalStateException exception = assertThrows(
                IllegalStateException.class,
                runner::run
        );

        assertEquals(
                "CITYFEEDBACK_DEV_ADMIN_PASSWORD is not configured.",
                exception.getMessage()
        );

        verify(userService, never()).registerCitizen(
                anyString(),
                anyString(),
                anyString(),
                anyString()
        );
    }

    // --------------------------------------------------
    // Category Seeder Tests
    // --------------------------------------------------

    @Test
    void shouldSeedEightDefaultCategories() throws Exception {
        CommandLineRunner runner =
                devDataSeeder.seedCategoryData(categoryRepository);

        runner.run();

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

        CommandLineRunner runner =
                devDataSeeder.seedCategoryData(categoryRepository);

        runner.run();
        runner.run();

        assertEquals(8, categoryRepository.findAll().size());
    }

    @Test
    void shouldKeepExistingCategoriesWithoutCreatingDuplicates()
            throws Exception {

        FeedbackCategory existingCategory = new FeedbackCategory(
                "Straßen und Verkehr",
                "Meine eigene Beschreibung"
        );

        categoryRepository.save(existingCategory);

        CommandLineRunner runner =
                devDataSeeder.seedCategoryData(categoryRepository);

        runner.run();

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

    // --------------------------------------------------
    // In-Memory Test Repository
    // --------------------------------------------------

    private static class InMemoryTestCategoryRepository
            implements FeedbackCategoryRepository {

        private final Map<UUID, FeedbackCategory> categories =
                new HashMap<>();

        @Override
        public void save(FeedbackCategory category) {
            categories.put(category.getCategoryId(), category);
        }

        @Override
        public Optional<FeedbackCategory> findById(UUID id) {
            return Optional.ofNullable(categories.get(id));
        }

        @Override
        public List<FeedbackCategory> findAll() {
            return new ArrayList<>(categories.values());
        }

        @Override
        public boolean existsByNameForAnotherCategory(
                String name,
                UUID categoryId
        ) {
            return categories.values().stream()
                    .anyMatch(category ->
                            category.getName().equalsIgnoreCase(name)
                                    && !category.getCategoryId().equals(categoryId)
                    );
        }
    }
}
