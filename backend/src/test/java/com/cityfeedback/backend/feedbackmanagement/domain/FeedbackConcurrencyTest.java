package com.cityfeedback.backend.feedbackmanagement.domain;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.cityfeedback.backend.feedbackmanagement.domain.events.CommentCreatedEvent;
import com.cityfeedback.backend.feedbackmanagement.domain.model.Feedback;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.*;
import org.junit.jupiter.api.Test;

class FeedbackConcurrencyTest {

    @Test
    void shouldRetainAllCommentsAndEventsWhenAddedConcurrently() throws Exception {
        // Arrange
        Feedback feedback = new Feedback("Test feedback", "Test description", UUID.randomUUID(), UUID.randomUUID());

        // Remove the initial FeedbackSubmittedEvent
        feedback.pullDomainEvents();

        int threadCount = 12;
        int commentsPerThread = 1000;
        int expectedComments = threadCount * commentsPerThread;

        ExecutorService executor = Executors.newFixedThreadPool(threadCount);

        CountDownLatch ready = new CountDownLatch(threadCount);
        CountDownLatch start = new CountDownLatch(1);

        List<Future<?>> tasks = new ArrayList<>();

        try {
            // Act
            for (int i = 0; i < threadCount; i++) {
                int workerId = i;

                tasks.add(executor.submit(() -> {
                    ready.countDown();

                    if (!start.await(5, TimeUnit.SECONDS)) {
                        throw new IllegalStateException("Start signal timed out");
                    }

                    for (int j = 0; j < commentsPerThread; j++) {
                        feedback.addComment(UUID.randomUUID(), "Comment " + workerId + "-" + j);
                    }

                    return null;
                }));
            }

            assertTrue(ready.await(5, TimeUnit.SECONDS));
            start.countDown();

            for (Future<?> task : tasks) {
                task.get();
            }

            // Assert: All comments must be retained
            assertEquals(expectedComments, feedback.getComments().size());

            // Assert: All comment events must be retained
            long commentEventCount = feedback.pullDomainEvents().stream()
                    .filter(CommentCreatedEvent.class::isInstance)
                    .count();

            assertEquals(expectedComments, commentEventCount);

        } finally {
            start.countDown();
            executor.shutdownNow();
        }
    }
}
