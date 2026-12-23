package com.cityfeedback.backend.config;

import com.cityfeedback.backend.common.security.UserRole;
import com.cityfeedback.backend.feedbackmanagement.application.commands.ChangeFeedbackStatusCommand;
import com.cityfeedback.backend.feedbackmanagement.application.commands.CreateCommentCommand;
import com.cityfeedback.backend.feedbackmanagement.application.commands.SubmitFeedbackCommand;
import com.cityfeedback.backend.feedbackmanagement.application.services.CommentService;
import com.cityfeedback.backend.feedbackmanagement.application.services.FeedbackService;
import com.cityfeedback.backend.feedbackmanagement.domain.model.Feedback;
import com.cityfeedback.backend.feedbackmanagement.domain.model.FeedbackCategory;
import com.cityfeedback.backend.feedbackmanagement.domain.model.FeedbackStatus;
import com.cityfeedback.backend.feedbackmanagement.domain.repositories.FeedbackCategoryRepository;
import com.cityfeedback.backend.feedbackmanagement.domain.repositories.FeedbackRepository;
import com.cityfeedback.backend.usermanagement.application.commands.RegisterUserCommand;
import com.cityfeedback.backend.usermanagement.application.services.UserService;
import com.cityfeedback.backend.usermanagement.domain.exceptions.UserNotFoundException;
import com.cityfeedback.backend.usermanagement.domain.model.User;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;

import java.util.*;
import java.util.stream.Collectors;

@Configuration
@Profile("dev")
public class DevDataSeeder {

    private static final Logger logger =
            LoggerFactory.getLogger(DevDataSeeder.class);

    private static final String ADMIN_EMAIL =
            "admin@cityfeedback.local";

    private static final String CITIZEN_EMAIL =
            "citizen@cityfeedback.local";

    private static final String STAFF_EMAIL =
            "staff@cityfeedback.local";

    private static final List<FeedbackSeed> SAMPLE_FEEDBACKS = List.of(

            new FeedbackSeed(
                    "Schlagloch in der Hauptstraße",
                    "Auf Höhe der Hausnummer 24 befindet sich ein "
                            + "größeres Schlagloch auf der Fahrbahn.",
                    "Straßen und Verkehr",
                    FeedbackStatus.SUBMITTED,
                    List.of()
            ),

            new FeedbackSeed(
                    "Überfüllte Mülleimer am Stadtpark",
                    "Die Mülleimer am Haupteingang des Stadtparks "
                            + "sind seit mehreren Tagen überfüllt.",
                    "Müll und Sauberkeit",
                    FeedbackStatus.UNDER_REVIEW,
                    List.of(
                            new SeedComment(
                                    UserRole.STAFF,
                                    "Wir haben Ihr Anliegen aufgenommen "
                                            + "und prüfen den Sachverhalt."
                            )
                    )
            ),

            new FeedbackSeed(
                    "Defekte Straßenlaterne in der Lindenstraße",
                    "Die Straßenlaterne gegenüber der Hausnummer 15 "
                            + "funktioniert nicht mehr.",
                    "Straßenbeleuchtung",
                    FeedbackStatus.ACCEPTED,
                    List.of(
                            new SeedComment(
                                    UserRole.STAFF,
                                    "Das Anliegen wurde geprüft. "
                                            + "Die Reparatur wurde eingeplant."
                            )
                    )
            ),

            new FeedbackSeed(
                    "Beschädigte Parkbank am Spielplatz",
                    "Eine Sitzbank am Spielplatz ist beschädigt "
                            + "und kann nicht mehr sicher genutzt werden.",
                    "Parks und Grünanlagen",
                    FeedbackStatus.IN_PROGRESS,
                    List.of(
                            new SeedComment(
                                    UserRole.STAFF,
                                    "Die Arbeiten durch den zuständigen "
                                            + "Bauhof haben begonnen."
                            ),
                            new SeedComment(
                                    UserRole.CITIZEN,
                                    "Vielen Dank für die Rückmeldung!"
                            )
                    )
            ),

            new FeedbackSeed(
                    "Fehlendes Haltestellenschild",
                    "An der Bushaltestelle am Marktplatz fehlt "
                            + "das Haltestellenschild.",
                    "Öffentlicher Nahverkehr",
                    FeedbackStatus.RESOLVED,
                    List.of(
                            new SeedComment(
                                    UserRole.STAFF,
                                    "Das Haltestellenschild wurde "
                                            + "wieder angebracht."
                            )
                    )
            ),

            new FeedbackSeed(
                    "Abgestellter Anhänger auf Privatgrund",
                    "Ein abgestellter Anhänger blockiert eine "
                            + "private Grundstückszufahrt.",
                    "Sonstiges",
                    FeedbackStatus.REJECTED,
                    List.of(
                            new SeedComment(
                                    UserRole.STAFF,
                                    "Nach Prüfung liegt der gemeldete "
                                            + "Bereich auf Privatgrund und "
                                            + "fällt nicht in die Zuständigkeit "
                                            + "der Stadtverwaltung."
                            )
                    )
            )
    );

    private final String devPassword;

    public DevDataSeeder(
            @Value("${CITYFEEDBACK_DEV_PASSWORD}") String devPassword
    ) {
        this.devPassword = devPassword;
    }

    @Bean
    @Order(1)
    CommandLineRunner seedUserData(UserService userService) {
        return args -> initializeUsers(userService);
    }

    @Bean
    @Order(2)
    CommandLineRunner seedCategoryData(
            FeedbackCategoryRepository categoryRepository
    ) {
        return args -> initializeDefaultCategories(categoryRepository);
    }

    @Bean
    @Order(3)
    CommandLineRunner seedSampleFeedbackData(
            UserService userService,
            FeedbackService feedbackService,
            CommentService commentService,
            FeedbackRepository feedbackRepository,
            FeedbackCategoryRepository categoryRepository
    ) {
        return args -> initializeSampleFeedbacks(
                userService,
                feedbackService,
                commentService,
                feedbackRepository,
                categoryRepository
        );
    }

    private void initializeUsers(UserService userService) {
        ensureUser(
                userService,
                "Max",
                "Mustermann",
                CITIZEN_EMAIL,
                UserRole.CITIZEN
        );

        ensureUser(
                userService,
                "Anna",
                "Mitarbeiter",
                STAFF_EMAIL,
                UserRole.STAFF
        );

        ensureUser(
                userService,
                "Dev",
                "Admin",
                ADMIN_EMAIL,
                UserRole.ADMIN
        );

        logger.info("Development users are ready.");
    }

    private User ensureUser(
            UserService userService,
            String firstName,
            String lastName,
            String email,
            UserRole role
    ) {
        User user;

        try {
            user = userService.findByEmail(email);
        } catch (UserNotFoundException exception) {
            if (devPassword == null || devPassword.isBlank()) {
                throw new IllegalStateException(
                        "CITYFEEDBACK_DEV_PASSWORD is not configured."
                );
            }

            user = userService.registerCitizen(
                    new RegisterUserCommand(
                            firstName,
                            lastName,
                            email,
                            devPassword
                    )
            );
        }

        if (user.getRole() != role) {
            userService.changeUserRole(user.getId(), role);
            user = userService.findByEmail(email);
        }

        return user;
    }

    private void initializeDefaultCategories(
            FeedbackCategoryRepository categoryRepository
    ) {
        List<FeedbackCategory> defaultCategories = List.of(
                new FeedbackCategory(
                        "Straßen und Verkehr",
                        "Straßenschäden, Schlaglöcher, Verkehrsschilder "
                                + "und Verkehrssicherheit"
                ),
                new FeedbackCategory(
                        "Müll und Sauberkeit",
                        "Verschmutzung, überfüllte Mülleimer und "
                                + "illegale Müllablagerungen"
                ),
                new FeedbackCategory(
                        "Parks und Grünanlagen",
                        "Öffentliche Parks, Bäume, Spielplätze "
                                + "und Grünflächen"
                ),
                new FeedbackCategory(
                        "Straßenbeleuchtung",
                        "Defekte Straßenlaternen und unzureichende Beleuchtung"
                ),
                new FeedbackCategory(
                        "Öffentlicher Nahverkehr",
                        "Bushaltestellen, öffentliche Verkehrsmittel "
                                + "und Barrierefreiheit"
                ),
                new FeedbackCategory(
                        "Öffentliche Einrichtungen",
                        "Schäden an öffentlichen Gebäuden und Infrastruktur"
                ),
                new FeedbackCategory(
                        "Lärm und Ruhestörung",
                        "Lärmbelästigung und Störungen im öffentlichen Raum"
                ),
                new FeedbackCategory(
                        "Sonstiges",
                        "Anliegen, die keiner anderen Kategorie "
                                + "zugeordnet werden können"
                )
        );

        Set<String> existingCategoryNames = categoryRepository.findAll()
                .stream()
                .map(category ->
                        category.getName().toLowerCase(Locale.ROOT))
                .collect(Collectors.toSet());

        defaultCategories.stream()
                .filter(category -> !existingCategoryNames.contains(
                        category.getName().toLowerCase(Locale.ROOT)
                ))
                .forEach(categoryRepository::save);

        logger.info("Development categories are ready.");
    }

    private void initializeSampleFeedbacks(
            UserService userService,
            FeedbackService feedbackService,
            CommentService commentService,
            FeedbackRepository feedbackRepository,
            FeedbackCategoryRepository categoryRepository
    ) {
        User citizen = userService.findByEmail(CITIZEN_EMAIL);
        User staff = userService.findByEmail(STAFF_EMAIL);

        Map<String, UUID> categoryIds = categoryRepository.findAll()
                .stream()
                .collect(Collectors.toMap(
                        FeedbackCategory::getName,
                        FeedbackCategory::getCategoryId
                ));

        for (FeedbackSeed seed : SAMPLE_FEEDBACKS) {
            UUID categoryId = categoryIds.get(seed.categoryName());

            if (categoryId == null) {
                throw new IllegalStateException(
                        "Missing development category: "
                                + seed.categoryName()
                );
            }

            Feedback feedback = feedbackRepository
                    .findByCitizenId(citizen.getId())
                    .stream()
                    .filter(existing ->
                            existing.getTitle().equals(seed.title()))
                    .findFirst()
                    .orElse(null);

            if (feedback == null) {
                feedback = feedbackService.submitFeedback(
                        new SubmitFeedbackCommand(
                                seed.title(),
                                seed.description(),
                                citizen.getId(),
                                categoryId
                        )
                );

                advanceFeedbackToStatus(
                        feedback,
                        seed.status(),
                        feedbackService
                );
            }

            ensureSampleComments(
                    feedback,
                    seed.comments(),
                    citizen,
                    staff,
                    commentService,
                    feedbackRepository
            );
        }

        logger.info("Development feedback data is ready.");
    }

    private void advanceFeedbackToStatus(
            Feedback feedback,
            FeedbackStatus targetStatus,
            FeedbackService feedbackService
    ) {
        List<FeedbackStatus> transitions = switch (targetStatus) {
            case SUBMITTED -> List.of();

            case UNDER_REVIEW -> List.of(FeedbackStatus.UNDER_REVIEW);

            case ACCEPTED -> List.of(
                    FeedbackStatus.UNDER_REVIEW,
                    FeedbackStatus.ACCEPTED
            );

            case REJECTED -> List.of(
                    FeedbackStatus.UNDER_REVIEW,
                    FeedbackStatus.REJECTED
            );

            case IN_PROGRESS -> List.of(
                    FeedbackStatus.UNDER_REVIEW,
                    FeedbackStatus.ACCEPTED,
                    FeedbackStatus.IN_PROGRESS
            );

            case RESOLVED -> List.of(
                    FeedbackStatus.UNDER_REVIEW,
                    FeedbackStatus.ACCEPTED,
                    FeedbackStatus.IN_PROGRESS,
                    FeedbackStatus.RESOLVED
            );
        };

        for (FeedbackStatus nextStatus : transitions) {
            feedbackService.changeFeedbackStatus(
                    new ChangeFeedbackStatusCommand(
                            feedback.getId(),
                            nextStatus
                    )
            );
        }
    }

    private void ensureSampleComments(
            Feedback feedback,
            List<SeedComment> comments,
            User citizen,
            User staff,
            CommentService commentService,
            FeedbackRepository feedbackRepository
    ) {
        for (SeedComment seedComment : comments) {
            User author = seedComment.authorRole() == UserRole.STAFF
                    ? staff
                    : citizen;

            boolean alreadyExists = feedback.getComments()
                    .stream()
                    .anyMatch(comment ->
                            comment.getAuthorId().equals(author.getId())
                                    && comment.getContent().equals(
                                    seedComment.content()
                            )
                    );

            if (!alreadyExists) {
                commentService.createCommentAsAuthor(
                        new CreateCommentCommand(
                                feedback.getId(),
                                author.getId(),
                                author.getId(),
                                author.getRole(),
                                seedComment.content()
                        )
                );

                feedback = feedbackRepository.findById(feedback.getId())
                        .orElseThrow();
            }
        }
    }

    private record FeedbackSeed(
            String title,
            String description,
            String categoryName,
            FeedbackStatus status,
            List<SeedComment> comments
    ) {
    }

    private record SeedComment(
            UserRole authorRole,
            String content
    ) {
    }
}