package com.cityfeedback.backend.feedbackmanagement.infrastructure;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.cityfeedback.backend.feedbackmanagement.domain.model.Feedback;
import com.cityfeedback.backend.feedbackmanagement.infrastructure.persistence.InMemoryFeedbackRepository;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.*;
import org.junit.jupiter.api.Test;

class InMemoryFeedbackRepositoryConcurrencyTest {

    @Test
    void shouldRetainAllFeedbacksWhenSavedConcurrently() throws Exception {
        // Arrange
        InMemoryFeedbackRepository repository = new InMemoryFeedbackRepository();

        int threadCount = 12;
        int feedbacksPerThread = 500;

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

                    for (int j = 0; j < feedbacksPerThread; j++) {
                        Feedback feedback = new Feedback(
                                "Feedback " + workerId + "-" + j,
                                "Test description",
                                UUID.randomUUID(),
                                UUID.randomUUID());

                        repository.save(feedback);
                    }

                    return null;
                }));
            }

            assertTrue(ready.await(5, TimeUnit.SECONDS));
            start.countDown();

            for (Future<?> task : tasks) {
                task.get();
            }

            // Assert
            assertEquals(threadCount * feedbacksPerThread, repository.findAll().size());

        } finally {
            start.countDown();
            executor.shutdownNow();
        }
    }
}
