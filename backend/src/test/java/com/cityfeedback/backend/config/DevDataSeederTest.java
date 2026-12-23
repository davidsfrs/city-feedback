package com.cityfeedback.backend.config;

import com.cityfeedback.backend.common.application.ports.DomainEventPublisher;
import com.cityfeedback.backend.common.security.UserRole;
import com.cityfeedback.backend.feedbackmanagement.application.services.CommentService;
import com.cityfeedback.backend.feedbackmanagement.application.services.FeedbackService;
import com.cityfeedback.backend.feedbackmanagement.domain.model.Feedback;
import com.cityfeedback.backend.feedbackmanagement.domain.model.FeedbackCategory;
import com.cityfeedback.backend.feedbackmanagement.domain.model.FeedbackStatus;
import com.cityfeedback.backend.feedbackmanagement.domain.repositories.FeedbackCategoryRepository;
import com.cityfeedback.backend.feedbackmanagement.domain.repositories.FeedbackRepository;
import com.cityfeedback.backend.feedbackmanagement.infrastructure.persistence.InMemoryFeedbackCategoryRepository;
import com.cityfeedback.backend.feedbackmanagement.infrastructure.persistence.InMemoryFeedbackRepository;
import com.cityfeedback.backend.usermanagement.application.commands.RegisterUserCommand;
import com.cityfeedback.backend.usermanagement.application.services.UserService;
import com.cityfeedback.backend.usermanagement.domain.exceptions.UserNotFoundException;
import com.cityfeedback.backend.usermanagement.domain.model.User;
import com.cityfeedback.backend.usermanagement.domain.repositories.UserRepository;
import com.cityfeedback.backend.usermanagement.infrastructure.persistence.InMemoryUserRepository;
import com.cityfeedback.backend.usermanagement.infrastructure.security.BCryptPasswordHasher;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.boot.CommandLineRunner;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.mock;

class DevDataSeederTest {

    private static final String ADMIN_EMAIL = "admin@cityfeedback.local";
    private static final String CITIZEN_EMAIL = "citizen@cityfeedback.local";
    private static final String STAFF_EMAIL = "staff@cityfeedback.local";
    private static final String TEST_PASSWORD = "DevAdminTest123!";

    private UserService userService;
    private FeedbackCategoryRepository categoryRepository;
    private FeedbackRepository feedbackRepository;
    private FeedbackService feedbackService;
    private CommentService commentService;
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
        feedbackRepository = new InMemoryFeedbackRepository();

        feedbackService = new FeedbackService(
                feedbackRepository,
                categoryRepository,
                eventPublisher
        );

        commentService = new CommentService(
                feedbackRepository,
                eventPublisher
        );

        devDataSeeder = new DevDataSeeder(TEST_PASSWORD);
    }

    @Test
    void shouldCreateCitizenStaffAndAdminAccounts() throws Exception {
        CommandLineRunner runner = devDataSeeder.seedUserData(userService);

        runner.run();

        User citizen = userService.findByEmail(CITIZEN_EMAIL);
        User staff = userService.findByEmail(STAFF_EMAIL);
        User admin = userService.findByEmail(ADMIN_EMAIL);

        assertEquals(UserRole.CITIZEN, citizen.getRole());
        assertEquals(UserRole.STAFF, staff.getRole());
        assertEquals(UserRole.ADMIN, admin.getRole());

        assertEquals(3, userService.getAllUsers().size());
    }

    @Test
    void shouldNotCreateDuplicateUsersWhenExecutedTwice() throws Exception {
        CommandLineRunner runner = devDataSeeder.seedUserData(userService);

        runner.run();
        runner.run();

        assertEquals(3, userService.getAllUsers().size());
    }

    @Test
    void shouldPromoteExistingUserToAdmin() throws Exception {
        User existingUser = userService.registerCitizen(
                new RegisterUserCommand(
                        "Existing",
                        "User",
                        ADMIN_EMAIL,
                        TEST_PASSWORD
                )
        );

        assertEquals(UserRole.CITIZEN, existingUser.getRole());

        CommandLineRunner runner = devDataSeeder.seedUserData(userService);

        runner.run();

        User updatedUser = userService.findByEmail(ADMIN_EMAIL);

        assertEquals(existingUser.getId(), updatedUser.getId());
        assertEquals(UserRole.ADMIN, updatedUser.getRole());
    }

    @Test
    void shouldThrowExceptionWhenPasswordIsMissingAndUserDoesNotExist() {
        DevDataSeeder seederWithoutPassword = new DevDataSeeder(null);

        CommandLineRunner runner =
                seederWithoutPassword.seedUserData(userService);

        IllegalStateException exception = assertThrows(
                IllegalStateException.class,
                () -> runner.run()
        );

        assertEquals(
                "CITYFEEDBACK_DEV_PASSWORD is not configured.",
                exception.getMessage()
        );

        assertThrows(
                UserNotFoundException.class,
                () -> userService.findByEmail(CITIZEN_EMAIL)
        );
    }

    @Test
    void shouldSeedEightDefaultCategories() throws Exception {
        CommandLineRunner runner =
                devDataSeeder.seedCategoryData(categoryRepository);

        runner.run();

        List<FeedbackCategory> categories = categoryRepository.findAll();

        assertEquals(8, categories.size());
        assertTrue(categories.stream().allMatch(FeedbackCategory::isActive));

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

        List<FeedbackCategory> categories = categoryRepository.findAll();

        assertEquals(8, categories.size());

        FeedbackCategory savedCategory = categoryRepository
                .findById(existingCategory.getCategoryId())
                .orElseThrow();

        assertEquals("Straßen und Verkehr", savedCategory.getName());
        assertEquals(
                "Meine eigene Beschreibung",
                savedCategory.getDescription()
        );
    }

    @Test
    void shouldSeedFeedbackForAllStatusesAndIncludeComments()
            throws Exception {

        runDevelopmentSeeders();

        User citizen = userService.findByEmail(CITIZEN_EMAIL);
        User staff = userService.findByEmail(STAFF_EMAIL);

        List<Feedback> feedbacks =
                feedbackRepository.findByCitizenId(citizen.getId());

        assertEquals(6, feedbacks.size());

        Set<FeedbackStatus> statuses = feedbacks.stream()
                .map(Feedback::getStatus)
                .collect(Collectors.toSet());

        assertEquals(
                Set.of(
                        FeedbackStatus.SUBMITTED,
                        FeedbackStatus.UNDER_REVIEW,
                        FeedbackStatus.ACCEPTED,
                        FeedbackStatus.REJECTED,
                        FeedbackStatus.IN_PROGRESS,
                        FeedbackStatus.RESOLVED
                ),
                statuses
        );

        assertTrue(feedbacks.stream()
                .anyMatch(feedback -> !feedback.getComments().isEmpty()));

        assertTrue(feedbacks.stream()
                .flatMap(feedback -> feedback.getComments().stream())
                .anyMatch(comment ->
                        comment.getAuthorId().equals(staff.getId())));
    }

    @Test
    void shouldNotCreateDuplicateFeedbackOrCommentsWhenExecutedTwice()
            throws Exception {

        runDevelopmentSeeders();

        User citizen = userService.findByEmail(CITIZEN_EMAIL);

        List<Feedback> firstRunFeedbacks =
                feedbackRepository.findByCitizenId(citizen.getId());

        int firstRunCommentCount = firstRunFeedbacks.stream()
                .mapToInt(feedback -> feedback.getComments().size())
                .sum();

        runDevelopmentSeeders();

        List<Feedback> secondRunFeedbacks =
                feedbackRepository.findByCitizenId(citizen.getId());

        int secondRunCommentCount = secondRunFeedbacks.stream()
                .mapToInt(feedback -> feedback.getComments().size())
                .sum();

        assertEquals(6, secondRunFeedbacks.size());
        assertEquals(firstRunCommentCount, secondRunCommentCount);
    }

    private void runDevelopmentSeeders() throws Exception {
        devDataSeeder.seedUserData(userService).run();

        devDataSeeder.seedCategoryData(categoryRepository).run();

        devDataSeeder.seedSampleFeedbackData(
                userService,
                feedbackService,
                commentService,
                feedbackRepository,
                categoryRepository
        ).run();
    }
}