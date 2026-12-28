package com.cityfeedback.backend.usermanagement.application;

import com.cityfeedback.backend.common.application.ports.DomainEventPublisher;
import com.cityfeedback.backend.common.security.UserRole;
import com.cityfeedback.backend.usermanagement.application.commands.RegisterUserCommand;
import com.cityfeedback.backend.usermanagement.application.exceptions.InvalidCredentialsException;
import com.cityfeedback.backend.usermanagement.application.ports.PasswordHasher;
import com.cityfeedback.backend.usermanagement.application.services.UserService;
import com.cityfeedback.backend.usermanagement.domain.events.UserRegisteredEvent;
import com.cityfeedback.backend.usermanagement.domain.exceptions.EmailAlreadyRegisteredException;
import com.cityfeedback.backend.usermanagement.domain.exceptions.UserNotFoundException;
import com.cityfeedback.backend.usermanagement.domain.model.AccountStatus;
import com.cityfeedback.backend.usermanagement.domain.model.User;
import com.cityfeedback.backend.usermanagement.domain.repositories.UserRepository;
import com.cityfeedback.backend.usermanagement.domain.valueobjects.EmailAddress;
import com.cityfeedback.backend.usermanagement.infrastructure.persistence.InMemoryUserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import com.cityfeedback.backend.usermanagement.domain.exceptions.SelfDeactivationException;
import com.cityfeedback.backend.usermanagement.domain.exceptions.LastActiveAdminException;

import java.util.concurrent.CountDownLatch;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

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

    private RegisterUserCommand registrationCommand(
            String firstName,
            String lastName,
            String email,
            String password
    ) {
        return new RegisterUserCommand(firstName, lastName, email, password);
    }

    private User registerAdmin(String email) {
        User admin = userService.registerCitizen(registrationCommand(
                "Admin",
                "User",
                email,
                "securePassword123"
        ));

        userService.changeUserRole(admin.getId(), UserRole.ADMIN);

        return admin;
    }

    @Test
    void shouldRegisterCitizenSuccessfully() {
        User user = userService.registerCitizen(registrationCommand(
                "Max", "Mustermann", "max@example.com", "securePassword123"
        ));

        assertNotNull(user.getId());
        assertEquals("Max", user.getFirstName());
        assertEquals("Mustermann", user.getLastName());
        assertEquals(new EmailAddress("max@example.com"), user.getEmail());
        assertEquals(UserRole.CITIZEN, user.getRole());
        assertEquals(AccountStatus.ACTIVE, user.getAccountStatus());
        assertEquals("hashed-securePassword123", user.getPasswordHash());
        assertTrue(repository.findById(user.getId()).isPresent());
    }

    @Test
    void shouldRejectRegistrationWithDuplicateEmail() {
        userService.registerCitizen(registrationCommand(
                "Max", "Mustermann", "max@example.com", "securePassword123"
        ));

        assertThrows(EmailAlreadyRegisteredException.class, () ->
                userService.registerCitizen(registrationCommand(
                        "Anna", "Musterfrau", "max@example.com", "anotherPassword123"
                ))
        );
    }

    @Test
    void shouldRejectBlankPassword() {
        assertThrows(IllegalArgumentException.class, () ->
                userService.registerCitizen(registrationCommand(
                        "Max", "Mustermann", "max@example.com", " "
                ))
        );
    }

    @Test
    void shouldDeactivateUserSuccessfully() {
        User user = userService.registerCitizen(registrationCommand(
                "Max", "Mustermann", "max@example.com", "securePassword123"
        ));

        userService.deactivateUser(user.getId(), UUID.randomUUID());

        assertEquals(AccountStatus.INACTIVE, user.getAccountStatus());
    }

    @Test
    void shouldThrowExceptionWhenDeactivatingUnknownUser() {
        assertThrows(UserNotFoundException.class, () ->
                userService.deactivateUser(UUID.randomUUID(), UUID.randomUUID())
        );
    }

    @Test
    void shouldActivateUserSuccessfully() {
        User user = userService.registerCitizen(registrationCommand(
                "Max", "Mustermann", "max@example.com", "securePassword123"
        ));

        userService.deactivateUser(user.getId(), UUID.randomUUID());
        userService.activateUser(user.getId());

        assertEquals(AccountStatus.ACTIVE, user.getAccountStatus());
    }

    @Test
    void shouldThrowExceptionWhenActivatingUnknownUser() {
        assertThrows(UserNotFoundException.class, () ->
                userService.activateUser(UUID.randomUUID())
        );
    }

    @Test
    void shouldLoginSuccessfully() {
        userService.registerCitizen(registrationCommand(
                "Max", "Mustermann", "max@example.com", "securePassword123"
        ));

        User loggedInUser = userService.login(
                "max@example.com", "securePassword123"
        );

        assertEquals("max@example.com", loggedInUser.getEmail().value());
        assertEquals(UserRole.CITIZEN, loggedInUser.getRole());
    }

    @Test
    void shouldRejectLoginWithWrongPassword() {
        userService.registerCitizen(registrationCommand(
                "Max", "Mustermann", "max@example.com", "securePassword123"
        ));

        assertThrows(InvalidCredentialsException.class, () ->
                userService.login("max@example.com", "wrongPassword")
        );
    }

    @Test
    void shouldRejectPasswordShorterThanEightCharacters() {
        assertThrows(IllegalArgumentException.class, () ->
                userService.registerCitizen(registrationCommand(
                        "Max", "Mustermann", "max@example.com", "short"
                ))
        );
    }

    @Test
    void shouldAcceptPasswordWithExactlyEightCharacters() {
        User user = userService.registerCitizen(registrationCommand(
                "Max", "Mustermann", "max@example.com", "12345678"
        ));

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
                userService.login("invalid-email", "securePassword123")
        );
    }

    @Test
    void shouldRejectLoginForInactiveUser() {
        User user = userService.registerCitizen(registrationCommand(
                "Max", "Mustermann", "max@example.com", "securePassword123"
        ));

        userService.deactivateUser(user.getId(), UUID.randomUUID());

        assertThrows(InvalidCredentialsException.class, () ->
                userService.login("max@example.com", "securePassword123")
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
        User user = userService.registerCitizen(registrationCommand(
                "Max", "Mustermann", "max@example.com", "securePassword123"
        ));

        userService.deactivateUser(user.getId(), UUID.randomUUID());

        InvalidCredentialsException exception = assertThrows(
                InvalidCredentialsException.class,
                () -> userService.login("max@example.com", "securePassword123")
        );

        assertEquals("Invalid email or password", exception.getMessage());
    }

    @Test
    void shouldChangeUserRoleSuccessfully() {
        User user = userService.registerCitizen(registrationCommand(
                "Max", "Mustermann", "max@example.com", "securePassword123"
        ));

        userService.changeUserRole(user.getId(), UserRole.STAFF);

        assertEquals(UserRole.STAFF, user.getRole());

        User updatedUser = repository.findById(user.getId()).orElseThrow();
        assertEquals(UserRole.STAFF, updatedUser.getRole());
    }

    @Test
    void shouldRejectRoleChangeForUnknownUser() {
        assertThrows(UserNotFoundException.class, () ->
                userService.changeUserRole(UUID.randomUUID(), UserRole.STAFF)
        );
    }

    @Test
    void shouldReturnAllRegisteredUsers() {
        User firstUser = userService.registerCitizen(registrationCommand(
                "Max", "Mustermann", "max@example.com", "securePassword123"
        ));

        User secondUser = userService.registerCitizen(registrationCommand(
                "Lisa", "Musterfrau", "lisa@example.com", "securePassword123"
        ));

        var users = userService.getAllUsers();

        assertEquals(2, users.size());
        assertTrue(users.contains(firstUser));
        assertTrue(users.contains(secondUser));
    }

    @Test
    void shouldFindUserByEmail() {
        User registeredUser = userService.registerCitizen(registrationCommand(
                "Max", "Mustermann", "max.find@example.com", "password123"
        ));

        User foundUser = userService.findByEmail("max.find@example.com");

        assertEquals(registeredUser.getId(), foundUser.getId());
    }

    @Test
    void shouldUpdateOwnName() {
        User user = userService.registerCitizen(registrationCommand(
                "Max", "Mustermann", "max.service-update@example.com", "password123"
        ));

        userService.updateOwnName(user.getId(), "Maximilian", "Muster");

        User updatedUser = repository.findById(user.getId()).orElseThrow();

        assertEquals("Maximilian", updatedUser.getFirstName());
        assertEquals("Muster", updatedUser.getLastName());
    }

    @Test
    void shouldPublishUserRegisteredEventAfterRegistration() {
        User user = userService.registerCitizen(registrationCommand(
                "Max", "Mustermann", "max@example.com", "securePassword123"
        ));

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
                failingUserService.registerCitizen(registrationCommand(
                        "Max", "Mustermann", "max@example.com", "securePassword123"
                ))
        );

        verify(eventPublisher, never()).publishAll(anyList());
    }

    @Test
    void shouldFindUserById() {
        User registeredUser = userService.registerCitizen(
                registrationCommand(
                        "Max",
                        "Mustermann",
                        "max.id@example.com",
                        "securePassword123"
                )
        );

        User foundUser = userService.findById(registeredUser.getId());

        assertEquals(registeredUser.getId(), foundUser.getId());
    }

    @Test
    void shouldThrowExceptionWhenFindingUnknownUserById() {
        assertThrows(
                UserNotFoundException.class,
                () -> userService.findById(UUID.randomUUID())
        );
    }

    @Test
    void shouldRejectSelfDeactivation() {
        User admin = userService.registerCitizen(registrationCommand(
                "Maria", "Schneider", "admin@example.com", "securePassword123"
        ));

        userService.changeUserRole(admin.getId(), UserRole.ADMIN);

        assertThrows(SelfDeactivationException.class, () ->
                userService.deactivateUser(admin.getId(), admin.getId())
        );

        assertEquals(AccountStatus.ACTIVE, admin.getAccountStatus());
    }

    @Test
    void shouldAllowAdminToDeactivateAnotherAdmin() {
        User actingAdmin = userService.registerCitizen(registrationCommand(
                "Maria", "Schneider", "admin@example.com", "securePassword123"
        ));

        User targetAdmin = userService.registerCitizen(registrationCommand(
                "Thomas", "Müller", "other-admin@example.com", "securePassword123"
        ));

        userService.changeUserRole(actingAdmin.getId(), UserRole.ADMIN);
        userService.changeUserRole(targetAdmin.getId(), UserRole.ADMIN);

        userService.deactivateUser(targetAdmin.getId(), actingAdmin.getId());

        assertEquals(AccountStatus.INACTIVE, targetAdmin.getAccountStatus());
        assertEquals(AccountStatus.ACTIVE, actingAdmin.getAccountStatus());
    }

    @Test
    void shouldRejectDemotingLastActiveAdminToCitizen() {
        User admin = registerAdmin("admin@example.com");

        assertThrows(LastActiveAdminException.class, () ->
                userService.changeUserRole(admin.getId(), UserRole.CITIZEN)
        );

        assertEquals(UserRole.ADMIN, admin.getRole());
    }

    @Test
    void shouldRejectDemotingLastActiveAdminToStaff() {
        User admin = registerAdmin("admin@example.com");

        assertThrows(LastActiveAdminException.class, () ->
                userService.changeUserRole(admin.getId(), UserRole.STAFF)
        );

        assertEquals(UserRole.ADMIN, admin.getRole());
    }

    @Test
    void shouldRejectDeactivationOfLastActiveAdmin() {
        User admin = registerAdmin("admin@example.com");

        assertThrows(LastActiveAdminException.class, () ->
                userService.deactivateUser(admin.getId(), UUID.randomUUID())
        );

        assertEquals(AccountStatus.ACTIVE, admin.getAccountStatus());
    }

    @Test
    void shouldAllowDemotionWhenAnotherActiveAdminExists() {
        User firstAdmin = registerAdmin("first-admin@example.com");
        User secondAdmin = registerAdmin("second-admin@example.com");

        userService.changeUserRole(firstAdmin.getId(), UserRole.CITIZEN);

        assertEquals(UserRole.CITIZEN, firstAdmin.getRole());
        assertEquals(UserRole.ADMIN, secondAdmin.getRole());
    }

    @Test
    void shouldNotCountInactiveAdminsAsActiveAdmins() {
        User activeAdmin = registerAdmin("active-admin@example.com");
        User inactiveAdmin = registerAdmin("inactive-admin@example.com");

        userService.deactivateUser(
                inactiveAdmin.getId(),
                activeAdmin.getId()
        );

        assertThrows(LastActiveAdminException.class, () ->
                userService.changeUserRole(
                        activeAdmin.getId(),
                        UserRole.STAFF
                )
        );

        assertEquals(UserRole.ADMIN, activeAdmin.getRole());
    }

    @Test
    void shouldAllowChangingTheRoleOfAnInactiveAdmin() {
        User activeAdmin = registerAdmin("active-admin@example.com");
        User inactiveAdmin = registerAdmin("inactive-admin@example.com");

        userService.deactivateUser(
                inactiveAdmin.getId(),
                activeAdmin.getId()
        );

        userService.changeUserRole(
                inactiveAdmin.getId(),
                UserRole.CITIZEN
        );

        assertEquals(UserRole.CITIZEN, inactiveAdmin.getRole());
        assertEquals(AccountStatus.INACTIVE, inactiveAdmin.getAccountStatus());
    }

    @Test
    void shouldAllowKeepingTheAdminRoleForTheLastActiveAdmin() {
        User admin = registerAdmin("admin@example.com");

        assertDoesNotThrow(() ->
                userService.changeUserRole(admin.getId(), UserRole.ADMIN)
        );

        assertEquals(UserRole.ADMIN, admin.getRole());
    }

    @Test
    void shouldAllowDemotionAfterAnotherAdminIsReactivated() {
        User firstAdmin = registerAdmin("first-admin@example.com");
        User secondAdmin = registerAdmin("second-admin@example.com");

        userService.deactivateUser(
                secondAdmin.getId(),
                firstAdmin.getId()
        );

        userService.activateUser(secondAdmin.getId());

        userService.changeUserRole(firstAdmin.getId(), UserRole.STAFF);

        assertEquals(UserRole.STAFF, firstAdmin.getRole());
        assertEquals(AccountStatus.ACTIVE, secondAdmin.getAccountStatus());
    }

    @Test
    void shouldPreserveOneActiveAdminDuringConcurrentChanges() throws Exception {
        User firstAdmin = registerAdmin("first-admin@example.com");
        User secondAdmin = registerAdmin("second-admin@example.com");

        CountDownLatch ready = new CountDownLatch(2);
        CountDownLatch start = new CountDownLatch(1);

        try (var executor = Executors.newFixedThreadPool(2)) {
            var roleChange = executor.submit(() -> {
                ready.countDown();
                start.await();

                try {
                    userService.changeUserRole(
                            firstAdmin.getId(),
                            UserRole.CITIZEN
                    );
                    return true;
                } catch (LastActiveAdminException exception) {
                    return false;
                }
            });

            var deactivation = executor.submit(() -> {
                ready.countDown();
                start.await();

                try {
                    userService.deactivateUser(
                            secondAdmin.getId(),
                            firstAdmin.getId()
                    );
                    return true;
                } catch (LastActiveAdminException exception) {
                    return false;
                }
            });

            boolean bothReady = ready.await(5, TimeUnit.SECONDS);
            start.countDown();

            assertTrue(bothReady);

            boolean roleChanged = roleChange.get(5, TimeUnit.SECONDS);
            boolean accountDeactivated = deactivation.get(5, TimeUnit.SECONDS);

            assertNotEquals(roleChanged, accountDeactivated);

            long activeAdminCount = userService.getAllUsers()
                    .stream()
                    .filter(user -> user.getRole() == UserRole.ADMIN)
                    .filter(user -> user.getAccountStatus() == AccountStatus.ACTIVE)
                    .count();

            assertEquals(1L, activeAdminCount);
        }
    }
}
