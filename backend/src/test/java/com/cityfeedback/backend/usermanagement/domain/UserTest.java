package com.cityfeedback.backend.usermanagement.domain;

import com.cityfeedback.backend.usermanagement.domain.events.UserRegisteredEvent;
import com.cityfeedback.backend.usermanagement.domain.model.AccountStatus;
import com.cityfeedback.backend.usermanagement.domain.model.User;
import com.cityfeedback.backend.usermanagement.domain.model.UserRole;
import com.cityfeedback.backend.usermanagement.domain.valueobjects.EmailAddress;
import org.junit.jupiter.api.Test;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

class UserTest {

    @Test
    void shouldCreateUserWithValidData() {
        EmailAddress email = new EmailAddress("max@example.com");

        User user = new User(
                UUID.randomUUID(),
                "Max",
                "Mustermann",
                email,
                "hashedPassword123",
                UserRole.CITIZEN
        );

        assertEquals("Max", user.getFirstName());
        assertEquals("Mustermann", user.getLastName());
        assertEquals(email, user.getEmail());
        assertEquals(UserRole.CITIZEN, user.getRole());
        assertEquals(AccountStatus.ACTIVE, user.getAccountStatus());
    }

    @Test
    void shouldRejectNullEmail() {
        assertThrows(IllegalArgumentException.class, () ->
                new User(
                        UUID.randomUUID(),
                        "Max",
                        "Mustermann",
                        null,
                        "hashedPassword123",
                        UserRole.CITIZEN
                )
        );
    }

    @Test
    void shouldRejectEmptyFirstName() {
        assertThrows(IllegalArgumentException.class, () ->
                new User(
                        UUID.randomUUID(),
                        "",
                        "Mustermann",
                        new EmailAddress("max@example.com"),
                        "hashedPassword123",
                        UserRole.CITIZEN
                )
        );
    }

    @Test
    void shouldRejectEmptyLastName() {
        assertThrows(IllegalArgumentException.class, () ->
                new User(
                        UUID.randomUUID(),
                        "Max",
                        "",
                        new EmailAddress("max@example.com"),
                        "hashedPassword123",
                        UserRole.CITIZEN
                )
        );
    }

    @Test
    void shouldRejectNullRole() {
        assertThrows(IllegalArgumentException.class, () ->
                new User(
                        UUID.randomUUID(),
                        "Max",
                        "Mustermann",
                        new EmailAddress("max@example.com"),
                        "hashedPassword123",
                        null
                )
        );
    }

    @Test
    void shouldDeactivateUser() {
        User user = new User(
                UUID.randomUUID(),
                "Max",
                "Mustermann",
                new EmailAddress("max@example.com"),
                "hashedPassword123",
                UserRole.CITIZEN
        );

        user.deactivate();

        assertEquals(AccountStatus.INACTIVE, user.getAccountStatus());
    }

    @Test
    void shouldActivateInactiveUser() {
        User user = new User(
                UUID.randomUUID(),
                "Max",
                "Mustermann",
                new EmailAddress("max@example.com"),
                "hashedPassword123",
                UserRole.CITIZEN
        );

        user.deactivate();
        user.activate();

        assertEquals(AccountStatus.ACTIVE, user.getAccountStatus());
    }


    @Test
    void shouldRejectNullId() {
        assertThrows(IllegalArgumentException.class, () ->
                new User(
                        null,
                        "Max",
                        "Mustermann",
                        new EmailAddress("max@example.com"),
                        "hashedPassword123",
                        UserRole.CITIZEN
                )
        );
    }

    @Test
    void shouldRejectBlankPasswordHash() {
        assertThrows(IllegalArgumentException.class, () ->
                new User(
                        UUID.randomUUID(),
                        "Max",
                        "Mustermann",
                        new EmailAddress("max@example.com"),
                        " ",
                        UserRole.CITIZEN
                )
        );
    }

    @Test
    void shouldRejectBlankFirstName() {
        assertThrows(IllegalArgumentException.class, () ->
                new User(
                        UUID.randomUUID(),
                        "   ",
                        "Mustermann",
                        new EmailAddress("max@example.com"),
                        "hashedPassword123",
                        UserRole.CITIZEN
                )
        );
    }

    @Test
    void shouldTrimWhitespaceFromNames() {
        User user = new User(
                UUID.randomUUID(),
                " Max ",
                " Mustermann ",
                new EmailAddress("max@example.com"),
                "hashed-password",
                UserRole.CITIZEN
        );

        assertEquals("Max", user.getFirstName());
        assertEquals("Mustermann", user.getLastName());
    }

    @Test
    void shouldChangeUserRole() {
        User user = new User(
                UUID.randomUUID(),
                "Max",
                "Mustermann",
                new EmailAddress("max@example.com"),
                "hashed-password",
                UserRole.CITIZEN
        );

        user.changeRole(UserRole.STAFF);

        assertEquals(UserRole.STAFF, user.getRole());
    }

    @Test
    void shouldRejectNullRoleWhenChangingRole() {
        User user = new User(
                UUID.randomUUID(),
                "Max",
                "Mustermann",
                new EmailAddress("max@example.com"),
                "hashed-password",
                UserRole.CITIZEN
        );

        assertThrows(
                IllegalArgumentException.class,
                () -> user.changeRole(null)
        );
    }

    @Test
    void shouldRejectFirstNameLongerThan100Characters() {
        String firstName = "A".repeat(101);

        assertThrows(
                IllegalArgumentException.class,
                () -> new User(
                        UUID.randomUUID(),
                        firstName,
                        "Mustermann",
                        new EmailAddress("test@example.com"),
                        "hashedPassword",
                        UserRole.CITIZEN
                )
        );
    }

    @Test
    void shouldRejectLastNameLongerThan100Characters() {
        String lastName = "B".repeat(101);

        assertThrows(
                IllegalArgumentException.class,
                () -> new User(
                        UUID.randomUUID(),
                        "Max",
                        lastName,
                        new EmailAddress("test@example.com"),
                        "hashedPassword",
                        UserRole.CITIZEN
                )
        );
    }

    @Test
    void shouldRegisterUserRegisteredEventWhenUserIsCreated() {
        UUID userId = UUID.randomUUID();

        User user = new User(
                userId,
                "Max",
                "Mustermann",
                new EmailAddress("max@example.com"),
                "hashedPassword123",
                UserRole.CITIZEN
        );

        assertEquals(1, user.getDomainEvents().size());

        UserRegisteredEvent event = (UserRegisteredEvent)
                user.getDomainEvents().get(0);

        assertEquals(userId, event.userId());
        assertNotNull(event.occurredAt());
    }
}
