package com.cityfeedback.backend.feedbackmanagement.domain.model;

import com.cityfeedback.backend.common.domain.events.DomainEvent;
import com.cityfeedback.backend.feedbackmanagement.domain.events.CommentCreatedEvent;
import com.cityfeedback.backend.feedbackmanagement.domain.events.FeedbackSubmittedEvent;
import com.cityfeedback.backend.feedbackmanagement.domain.events.FeedbackStatusChangedEvent;
import com.cityfeedback.backend.feedbackmanagement.domain.exceptions.InvalidFeedbackStatusTransitionException;
import lombok.Getter;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Getter
public class Feedback {

        public static final int MAX_TITLE_LENGTH = 150;
        public static final int MAX_DESCRIPTION_LENGTH = 5000;

        private final UUID id;
        private final String title;
        private final String description;
        private final LocalDateTime createdAt;
        private LocalDateTime updatedAt;
        private FeedbackStatus status;
        private final UUID citizenId;
        private final UUID categoryId;

        private final List<Comment> comments = new ArrayList<>();
        private final List<DomainEvent> domainEvents = new ArrayList<>();

        public Feedback(
                String title,
                String description,
                UUID citizenId,
                UUID categoryId
        ) {
                if (title == null || title.isBlank()) {
                        throw new IllegalArgumentException("Title must not be null or blank");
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
                                "Description must not exceed "
                                        + MAX_DESCRIPTION_LENGTH + " characters"
                        );
                }

                if (citizenId == null) {
                        throw new IllegalArgumentException("Citizen ID must not be null");
                }

                if (categoryId == null) {
                        throw new IllegalArgumentException("Category ID must not be null");
                }

                this.id = UUID.randomUUID();
                this.title = title;
                this.description = description;
                this.citizenId = citizenId;
                this.categoryId = categoryId;
                this.createdAt = LocalDateTime.now();
                this.updatedAt = this.createdAt;
                this.status = FeedbackStatus.SUBMITTED;

                registerEvent(new FeedbackSubmittedEvent(
                        this.id,
                        this.citizenId,
                        this.categoryId,
                        this.createdAt
                ));
        }

        public Comment addComment(UUID authorId, String content) {
                Comment comment = new Comment(this.id, authorId, content);

                comments.add(comment);

                registerEvent(new CommentCreatedEvent(
                        comment.getId(),
                        this.id,
                        comment.getAuthorId(),
                        comment.getCreatedAt()
                ));

                return comment;
        }

        public List<Comment> getComments() {
                return Collections.unmodifiableList(comments);
        }

        public Optional<Comment> findCommentById(UUID commentId) {
                if (commentId == null) {
                        return Optional.empty();
                }

                return comments.stream()
                        .filter(comment -> comment.getId().equals(commentId))
                        .findFirst();
        }

        public void changeStatus(FeedbackStatus newStatus) {
                FeedbackStatus previousStatus = this.status;

                if (!previousStatus.canTransitionTo(newStatus)) {
                        throw new InvalidFeedbackStatusTransitionException(
                                previousStatus,
                                newStatus
                        );
                }

                this.status = newStatus;
                this.updatedAt = LocalDateTime.now();

                registerEvent(new FeedbackStatusChangedEvent(
                        this.id,
                        this.citizenId,
                        previousStatus,
                        newStatus,
                        this.updatedAt
                ));
        }

        private void registerEvent(DomainEvent event) {
                domainEvents.add(event);
        }

        public List<DomainEvent> getDomainEvents() {
                return Collections.unmodifiableList(domainEvents);
        }

        public List<DomainEvent> pullDomainEvents() {
                List<DomainEvent> events = List.copyOf(domainEvents);
                domainEvents.clear();

                return events;
        }
}
