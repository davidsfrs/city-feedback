package com.cityfeedback.backend.usermanagement.application;

import com.cityfeedback.backend.common.application.ports.DomainEventPublisher;
import com.cityfeedback.backend.usermanagement.domain.events.UserRegisteredEvent;
import com.cityfeedback.backend.usermanagement.domain.exceptions.EmailAlreadyRegisteredException;
import com.cityfeedback.backend.usermanagement.application.exceptions.InvalidCredentialsException;
import com.cityfeedback.backend.usermanagement.domain.exceptions.UserNotFoundException;
import com.cityfeedback.backend.usermanagement.application.ports.PasswordHasher;
import com.cityfeedback.backend.usermanagement.application.services.UserService;
import com.cityfeedback.backend.usermanagement.domain.model.AccountStatus;
import com.cityfeedback.backend.usermanagement.domain.model.User;
import com.cityfeedback.backend.usermanagement.domain.model.UserRole;
import com.cityfeedback.backend.usermanagement.domain.repositories.UserRepository;
import com.cityfeedback.backend.usermanagement.domain.valueobjects.EmailAddress;
import com.cityfeedback.backend.usermanagement.infrastructure.persistence.InMemoryUserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.argThat;
import static org.mockito.Mockito.*;

class UserServiceTest {

    private InMemoryUserRepository repository;
    private UserService userService;
    private DomainEventPublisher eventPublisher;

    @BeforeEach
    void setUp() {
        repository = new InMemoryUserRepository();

        PasswordHasher passwordHasher = new PasswordHasher() {

            @Override
            public String hash(String rawPassword) {
                return "hashed-" + rawPassword;
            }

            @Override
            public boolean matches(String rawPassword, String passwordHash) {
                return passwordHash.equals("hashed-" + rawPassword);
            }
        };

        eventPublisher = mock(DomainEventPublisher.class);

        userService = new UserService(
                repository,
                passwordHasher,
                eventPublisher
        );
    }

    @Test
    void shouldRegisterCitizenSuccessfully() {
        User user = userService.registerCitizen(
                "Max",
                "Mustermann",
                "max@example.com",
                "securePassword123"
        );

        assertNotNull(user.getId());
        assertEquals("Max", user.getFirstName());
        assertEquals("Mustermann", user.getLastName());
        assertEquals(
                new EmailAddress("max@example.com"),
                user.getEmail()
        );
        assertEquals(UserRole.CITIZEN, user.getRole());
        assertEquals(AccountStatus.ACTIVE, user.getAccountStatus());
        assertEquals("hashed-securePassword123", user.getPasswordHash());

        assertTrue(repository.findById(user.getId()).isPresent());
    }

    @Test
    void shouldRejectRegistrationWithDuplicateEmail() {
        userService.registerCitizen(
                "Max",
                "Mustermann",
                "max@example.com",
                "securePassword123"
        );

        assertThrows(EmailAlreadyRegisteredException.class, () ->
                userService.registerCitizen(
                        "Anna",
                        "Musterfrau",
                        "max@example.com",
                        "anotherPassword123"
                )
        );
    }

    @Test
    void shouldRejectBlankPassword() {
        assertThrows(IllegalArgumentException.class, () ->
                userService.registerCitizen(
                        "Max",
                        "Mustermann",
                        "max@example.com",
                        " "
                )
        );
    }

    @Test
    void shouldDeactivateUserSuccessfully() {
        User user = userService.registerCitizen(
                "Max",
                "Mustermann",
                "max@example.com",
                "securePassword123"
        );

        userService.deactivateUser(user.getId());

        assertEquals(AccountStatus.INACTIVE, user.getAccountStatus());
    }

    @Test
    void shouldThrowExceptionWhenDeactivatingUnknownUser() {
        UUID unknownUserId = UUID.randomUUID();

        assertThrows(UserNotFoundException.class, () ->
                userService.deactivateUser(unknownUserId)
        );
    }

    @Test
    void shouldActivateUserSuccessfully() {
        User user = userService.registerCitizen(
                "Max",
                "Mustermann",
                "max@example.com",
                "securePassword123"
        );

        userService.deactivateUser(user.getId());

        userService.activateUser(user.getId());

        assertEquals(AccountStatus.ACTIVE, user.getAccountStatus());
    }

    @Test
    void shouldThrowExceptionWhenActivatingUnknownUser() {
        UUID unknownUserId = UUID.randomUUID();

        assertThrows(UserNotFoundException.class, () ->
                userService.activateUser(unknownUserId)
        );
    }

    @Test
    void shouldLoginSuccessfully() {
        userService.registerCitizen(
                "Max",
                "Mustermann",
                "max@example.com",
                "securePassword123"
        );

        User loggedInUser = userService.login(
                "max@example.com",
                "securePassword123"
        );

        assertEquals("max@example.com", loggedInUser.getEmail().value());
        assertEquals(UserRole.CITIZEN, loggedInUser.getRole());
    }

    @Test
    void shouldRejectLoginWithWrongPassword() {
        userService.registerCitizen(
                "Max",
                "Mustermann",
                "max@example.com",
                "securePassword123"
        );

        assertThrows(InvalidCredentialsException.class, () ->
                userService.login("max@example.com", "wrongPassword")
        );
    }

    @Test
    void shouldRejectPasswordShorterThanEightCharacters() {
        assertThrows(IllegalArgumentException.class, () ->
                userService.registerCitizen(
                        "Max",
                        "Mustermann",
                        "max@example.com",
                        "short"
                )
        );
    }

    @Test
    void shouldAcceptPasswordWithExactlyEightCharacters() {
        User user = userService.registerCitizen(
                "Max",
                "Mustermann",
                "max@example.com",
                "12345678"
        );

        assertNotNull(user.getId());
    }

    @Test
    void shouldRejectLoginForUnknownEmail() {
        assertThrows(InvalidCredentialsException.class, () ->
                userService.login("unknown@example.com", "somePassword")
        );
    }

    @Test
    void shouldRejectLoginWithInvalidEmailFormat() {
        assertThrows(InvalidCredentialsException.class, () ->
                userService.login(
                        "invalid-email",
                        "securePassword123"
                )
        );
    }

    @Test
    void shouldRejectLoginForInactiveUser() {
        User user = userService.registerCitizen(
                "Max",
                "Mustermann",
                "max@example.com",
                "securePassword123"
        );

        userService.deactivateUser(user.getId());

        assertThrows(InvalidCredentialsException.class, () ->
                userService.login(
                        "max@example.com",
                        "securePassword123"
                )
        );
    }

    @Test
    void shouldRejectLoginWithBlankPassword() {
        assertThrows(IllegalArgumentException.class, () ->
                userService.login("max@example.com", " ")
        );
    }

    @Test
    void shouldReturnSameErrorForInactiveAccount() {
        User user = userService.registerCitizen(
                "Max",
                "Mustermann",
                "max@example.com",
                "securePassword123"
        );

        userService.deactivateUser(user.getId());

        InvalidCredentialsException exception = assertThrows(
                InvalidCredentialsException.class,
                () -> userService.login(
                        "max@example.com",
                        "securePassword123"
                )
        );

        assertEquals(
                "Invalid email or password",
                exception.getMessage()
        );
    }

    @Test
    void shouldChangeUserRoleSuccessfully() {
        User user = userService.registerCitizen(
                "Max",
                "Mustermann",
                "max@example.com",
                "securePassword123"
        );

        userService.changeUserRole(user.getId(), UserRole.STAFF);

        assertEquals(UserRole.STAFF, user.getRole());

        User updatedUser = repository.findById(user.getId())
                .orElseThrow();

        assertEquals(UserRole.STAFF, updatedUser.getRole());
    }

    @Test
    void shouldRejectRoleChangeForUnknownUser() {
        UUID unknownUserId = UUID.randomUUID();

        assertThrows(
                UserNotFoundException.class,
                () -> userService.changeUserRole(
                        unknownUserId,
                        UserRole.STAFF
                )
        );
    }

    @Test
    void shouldReturnAllRegisteredUsers() {
        User firstUser = userService.registerCitizen(
                "Max",
                "Mustermann",
                "max@example.com",
                "securePassword123"
        );

        User secondUser = userService.registerCitizen(
                "Lisa",
                "Musterfrau",
                "lisa@example.com",
                "securePassword123"
        );

        var users = userService.getAllUsers();

        assertEquals(2, users.size());
        assertTrue(users.contains(firstUser));
        assertTrue(users.contains(secondUser));
    }

    @Test
    void shouldFindUserByEmail() {
        User registeredUser = userService.registerCitizen(
                "Max",
                "Mustermann",
                "max.find@example.com",
                "password123"
        );

        User foundUser = userService.findByEmail(
                "max.find@example.com"
        );

        assertEquals(registeredUser.getId(), foundUser.getId());
    }

    @Test
    void shouldUpdateOwnName() {
        User user = userService.registerCitizen(
                "Max",
                "Mustermann",
                "max.service-update@example.com",
                "password123"
        );

        userService.updateOwnName(
                user.getId(),
                "Maximilian",
                "Muster"
        );

        User updatedUser = repository
                .findById(user.getId())
                .orElseThrow();

        assertEquals("Maximilian", updatedUser.getFirstName());
        assertEquals("Muster", updatedUser.getLastName());
    }

    @Test
    void shouldPublishUserRegisteredEventAfterRegistration() {
        User user = userService.registerCitizen(
                "Max",
                "Mustermann",
                "max@example.com",
                "securePassword123"
        );

        verify(eventPublisher).publishAll(argThat(events ->
                events.size() == 1
                        && events.get(0) instanceof UserRegisteredEvent event
                        && event.userId().equals(user.getId())
        ));
    }

    @Test
    void shouldNotPublishEventWhenSavingUserFails() {
        UserRepository failingRepository = mock(UserRepository.class);

        PasswordHasher passwordHasher = new PasswordHasher() {
            @Override
            public String hash(String rawPassword) {
                return "hashed-" + rawPassword;
            }

            @Override
            public boolean matches(String rawPassword, String passwordHash) {
                return passwordHash.equals("hashed-" + rawPassword);
            }
        };

        UserService failingUserService = new UserService(
                failingRepository,
                passwordHasher,
                eventPublisher
        );

        doThrow(new RuntimeException("Database error"))
                .when(failingRepository).save(any(User.class));

        assertThrows(RuntimeException.class, () ->
                failingUserService.registerCitizen(
                        "Max",
                        "Mustermann",
                        "max@example.com",
                        "securePassword123"
                )
        );

        verify(eventPublisher, never()).publishAll(anyList());
    }
}