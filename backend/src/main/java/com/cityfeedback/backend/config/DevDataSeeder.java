package com.cityfeedback.backend.config;

import com.cityfeedback.backend.common.security.UserRole;
import com.cityfeedback.backend.feedbackmanagement.domain.model.FeedbackCategory;
import com.cityfeedback.backend.feedbackmanagement.domain.repositories.FeedbackCategoryRepository;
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

import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.stream.Collectors;

@Configuration
@Profile("dev")
public class DevDataSeeder {

    private static final Logger logger =
            LoggerFactory.getLogger(DevDataSeeder.class);

    private final String adminPassword;

    public DevDataSeeder(
            @Value("${CITYFEEDBACK_DEV_ADMIN_PASSWORD}") String adminPassword
    ) {
        this.adminPassword = adminPassword;
    }

    @Bean
    CommandLineRunner seedAdminData(UserService userService) {
        return args -> initializeAdmin(userService);
    }

    @Bean
    CommandLineRunner seedCategoryData(
            FeedbackCategoryRepository categoryRepository
    ) {
        return args -> initializeDefaultCategories(categoryRepository);
    }

    private void initializeAdmin(UserService userService) {
        String email = "admin@cityfeedback.local";

        try {
            User admin = userService.findByEmail(email);

            if (admin.getRole() != UserRole.ADMIN) {
                userService.changeUserRole(admin.getId(), UserRole.ADMIN);
            }

            logger.info("Development admin is ready.");

        } catch (UserNotFoundException exception) {
            if (adminPassword == null || adminPassword.isBlank()) {
                throw new IllegalStateException(
                        "CITYFEEDBACK_DEV_ADMIN_PASSWORD is not configured."
                );
            }

            RegisterUserCommand command = new RegisterUserCommand(
                    "Dev",
                    "Admin",
                    email,
                    adminPassword
            );

            User admin = userService.registerCitizen(command);

            userService.changeUserRole(admin.getId(), UserRole.ADMIN);

            logger.info("Development admin created.");
        }
    }

    private void initializeDefaultCategories(
            FeedbackCategoryRepository categoryRepository
    ) {
        List<FeedbackCategory> defaultCategories = List.of(
                new FeedbackCategory(
                        "Straßen und Verkehr",
                        "Straßenschäden, Schlaglöcher, Verkehrsschilder und Verkehrssicherheit"
                ),
                new FeedbackCategory(
                        "Müll und Sauberkeit",
                        "Verschmutzung, überfüllte Mülleimer und illegale Müllablagerungen"
                ),
                new FeedbackCategory(
                        "Parks und Grünanlagen",
                        "Öffentliche Parks, Bäume, Spielplätze und Grünflächen"
                ),
                new FeedbackCategory(
                        "Straßenbeleuchtung",
                        "Defekte Straßenlaternen und unzureichende Beleuchtung"
                ),
                new FeedbackCategory(
                        "Öffentlicher Nahverkehr",
                        "Bushaltestellen, öffentliche Verkehrsmittel und Barrierefreiheit"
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
                        "Anliegen, die keiner anderen Kategorie zugeordnet werden können"
                )
        );

        Set<String> existingCategoryNames = categoryRepository.findAll()
                .stream()
                .map(category -> category.getName().toLowerCase(Locale.ROOT))
                .collect(Collectors.toSet());

        defaultCategories.stream()
                .filter(category -> !existingCategoryNames.contains(
                        category.getName().toLowerCase(Locale.ROOT)
                ))
                .forEach(categoryRepository::save);

        logger.info("Development categories are ready.");
    }
}
