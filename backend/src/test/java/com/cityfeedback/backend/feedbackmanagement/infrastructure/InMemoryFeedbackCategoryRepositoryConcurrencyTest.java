package com.cityfeedback.backend.feedbackmanagement.infrastructure.persistence;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.cityfeedback.backend.feedbackmanagement.domain.exceptions.DuplicateCategoryNameException;
import com.cityfeedback.backend.feedbackmanagement.domain.model.FeedbackCategory;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicIntegerArray;
import org.junit.jupiter.api.Test;

class InMemoryFeedbackCategoryRepositoryConcurrencyTest {

    @Test
    void shouldAllowOnlyOneCategoryWithSameNameWhenSavedConcurrently() throws Exception {
        // Arrange
        InMemoryFeedbackCategoryRepository repository = new InMemoryFeedbackCategoryRepository();

        int threadCount = 12;
        int rounds = 100;

        ExecutorService executor = Executors.newFixedThreadPool(threadCount);
        CyclicBarrier barrier = new CyclicBarrier(threadCount);

        AtomicIntegerArray successfulSaves = new AtomicIntegerArray(rounds);
        ConcurrentLinkedQueue<RuntimeException> unexpectedErrors = new ConcurrentLinkedQueue<>();

        List<Future<?>> tasks = new ArrayList<>();

        try {
            // Act
            for (int i = 0; i < threadCount; i++) {
                tasks.add(executor.submit(() -> {
                    for (int round = 0; round < rounds; round++) {
                        FeedbackCategory category = new FeedbackCategory("Category " + round, "Test description");

                        // Synchronize all threads before each save attempt
                        barrier.await(30, TimeUnit.SECONDS);

                        try {
                            repository.save(category);
                            successfulSaves.incrementAndGet(round);
                        } catch (DuplicateCategoryNameException expected) {
                            // Only one category with this name may be saved.
                        } catch (RuntimeException unexpected) {
                            // Collect unexpected errors without breaking the barrier.
                            unexpectedErrors.add(unexpected);
                        }
                    }

                    return null;
                }));
            }

            // Wait for all tasks to complete
            for (Future<?> task : tasks) {
                task.get();
            }

            // Assert: No unexpected errors occurred
            assertTrue(
                    unexpectedErrors.isEmpty(), () -> "Unexpected errors during concurrent saves: " + unexpectedErrors);

            // Assert: Exactly one category was saved per round
            for (int round = 0; round < rounds; round++) {
                assertEquals(1, successfulSaves.get(round), "Exactly one category should be saved in round " + round);
            }

            // Assert: Repository contains exactly 100 categories
            assertEquals(rounds, repository.findAll().size());

        } finally {
            executor.shutdownNow();
        }
    }
}
