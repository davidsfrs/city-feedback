package com.cityfeedback.backend.usermanagement.domain;

import com.cityfeedback.backend.usermanagement.domain.valueobjects.EmailAddress;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class EmailAddressTest {

    // Happy Path

    @Test
    void shouldAcceptValidEmailAddress() {
        EmailAddress email =
                new EmailAddress("max@example.com");

        assertEquals("max@example.com", email.value());
    }

    @Test
    void shouldNormalizeEmailAddressToLowerCase() {
        EmailAddress email =
                new EmailAddress("Max@Example.com");

        assertEquals("max@example.com", email.value());
    }

    // Negative Tests

    @Test
    void shouldRejectEmailWithoutAtSign() {
        assertThrows(IllegalArgumentException.class,
                () -> new EmailAddress("maxexample.com"));
    }

    @Test
    void shouldRejectEmailWithoutDomain() {
        assertThrows(IllegalArgumentException.class,
                () -> new EmailAddress("max@"));
    }

    @Test
    void shouldRejectEmailWithoutLocalPart() {
        assertThrows(IllegalArgumentException.class,
                () -> new EmailAddress("@example.com"));
    }

    @Test
    void shouldRejectEmptyEmail() {
        assertThrows(IllegalArgumentException.class,
                () -> new EmailAddress(""));
    }

    @Test
    void shouldRejectNullEmail() {
        assertThrows(IllegalArgumentException.class,
                () -> new EmailAddress(null));
    }

    // Edge Cases

    @Test
    void shouldRejectEmailContainingOnlyWhitespace() {
        assertThrows(IllegalArgumentException.class,
                () -> new EmailAddress("   "));
    }

    @Test
    void shouldRejectEmailWithoutDomainExtension() {
        assertThrows(IllegalArgumentException.class,
                () -> new EmailAddress("max@example"));
    }

    @Test
    void shouldRejectEmailWithMultipleAtSigns() {
        assertThrows(IllegalArgumentException.class,
                () -> new EmailAddress("max@@example.com"));
    }

    @Test
    void shouldRejectEmailContainingWhitespace() {
        assertThrows(IllegalArgumentException.class,
                () -> new EmailAddress("max mustermann@example.com"));
    }

    @Test
    void shouldConsiderEqualEmailAddressesAsEqual() {
        EmailAddress first = new EmailAddress("max@example.com");
        EmailAddress second = new EmailAddress("max@example.com");

        assertEquals(first, second);
    }

    @Test
    void shouldHaveSameHashCodeForEqualEmailAddresses() {
        EmailAddress first = new EmailAddress("max@example.com");
        EmailAddress second = new EmailAddress("max@example.com");

        assertEquals(first.hashCode(), second.hashCode());
    }

    @Test
    void shouldTrimWhitespaceFromEmail() {
        EmailAddress email = new EmailAddress(
                "  Max@Example.com  "
        );

        assertEquals("max@example.com", email.value());
    }

    @Test
    void shouldRejectConsecutiveDots() {
        assertThrows(
                IllegalArgumentException.class,
                () -> new EmailAddress("max..test@example.com")
        );
    }

    @Test
    void shouldRejectEmailLongerThan254Characters() {
        String email = "a".repeat(244) + "@example.com";

        assertThrows(
                IllegalArgumentException.class,
                () -> new EmailAddress(email)
        );
    }

    @Test
    void shouldRejectLocalPartLongerThan64Characters() {
        String email = "a".repeat(65) + "@example.com";

        assertThrows(
                IllegalArgumentException.class,
                () -> new EmailAddress(email)
        );
    }
}