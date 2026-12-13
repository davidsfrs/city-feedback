package com.cityfeedback.backend.feedbackmanagement.domain.model;

import com.cityfeedback.backend.feedbackmanagement.domain.exceptions.InvalidFeedbackStatusTransitionException;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.UUID;

@Getter
public class Feedback {

        public static final int MAX_TITLE_LENGTH = 150;
        public static final int MAX_DESCRIPTION_LENGTH = 5000;

        private final UUID id;
        private String title;
        private String description;
        private final LocalDateTime createdAt;
        private LocalDateTime updatedAt;
        private FeedbackStatus status;
        private final UUID citizenId;
        private final UUID categoryId;

        public Feedback(String title, String description, UUID citizenId, UUID categoryId) {

                if (title == null || title.isBlank()) {
                        throw new IllegalArgumentException(
                                "Title must not be null or blank"
                        );
                }

                if (title.length() > MAX_TITLE_LENGTH) {
                        throw new IllegalArgumentException(
                                "Title must not exceed " + MAX_TITLE_LENGTH + " characters"
                        );
                }

                if (description == null || description.isBlank()) {
                        throw new IllegalArgumentException(
                                "Description must not be null or blank"
                        );
                }

                if (description.length() > MAX_DESCRIPTION_LENGTH) {
                        throw new IllegalArgumentException(
                                "Description must not exceed " + MAX_DESCRIPTION_LENGTH + " characters"
                        );
                }

                if (citizenId == null) {
                        throw new IllegalArgumentException(
                                "Citizen ID must not be null"
                        );
                }

                if (categoryId == null) {
                        throw new IllegalArgumentException(
                                "Category ID must not be null"
                        );
                }

                this.id = UUID.randomUUID();
                this.title = title;
                this.description = description;
                this.citizenId = citizenId;
                this.categoryId = categoryId;
                this.createdAt = LocalDateTime.now();
                this.updatedAt = this.createdAt;
                this.status = FeedbackStatus.SUBMITTED;
        }

        public void changeStatus(FeedbackStatus newStatus) {

                if (!status.canTransitionTo(newStatus)) {
                        throw new InvalidFeedbackStatusTransitionException(status, newStatus);
                }

                this.status = newStatus;
                this.updatedAt = LocalDateTime.now();
        }
}