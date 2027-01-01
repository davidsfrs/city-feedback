package com.cityfeedback.backend.usermanagement.application.services;

import com.cityfeedback.backend.common.application.ports.DomainEventPublisher;
import com.cityfeedback.backend.common.security.UserRole;
import com.cityfeedback.backend.usermanagement.application.commands.ActivateUserCommand;
import com.cityfeedback.backend.usermanagement.application.commands.ChangeUserRoleCommand;
import com.cityfeedback.backend.usermanagement.application.commands.DeactivateUserCommand;
import com.cityfeedback.backend.usermanagement.application.commands.RegisterUserCommand;
import com.cityfeedback.backend.usermanagement.application.commands.UpdateOwnNameCommand;
import com.cityfeedback.backend.usermanagement.application.exceptions.InvalidCredentialsException;
import com.cityfeedback.backend.usermanagement.application.ports.PasswordHasher;
import com.cityfeedback.backend.usermanagement.domain.exceptions.EmailAlreadyRegisteredException;
import com.cityfeedback.backend.usermanagement.domain.exceptions.LastActiveAdminException;
import com.cityfeedback.backend.usermanagement.domain.exceptions.SelfDeactivationException;
import com.cityfeedback.backend.usermanagement.domain.exceptions.UserNotFoundException;
import com.cityfeedback.backend.usermanagement.domain.model.AccountStatus;
import com.cityfeedback.backend.usermanagement.domain.model.User;
import com.cityfeedback.backend.usermanagement.domain.repositories.UserRepository;
import com.cityfeedback.backend.usermanagement.domain.valueobjects.EmailAddress;
import java.util.List;
import java.util.Objects;
import java.util.UUID;
import org.springframework.stereotype.Service;

@Service
public class UserService {

    private final UserRepository userRepository;
    private final PasswordHasher passwordHasher;
    private final DomainEventPublisher domainEventPublisher;

    public UserService(
            UserRepository userRepository, PasswordHasher passwordHasher, DomainEventPublisher domainEventPublisher) {
        this.userRepository = Objects.requireNonNull(userRepository);
        this.passwordHasher = Objects.requireNonNull(passwordHasher);
        this.domainEventPublisher = Objects.requireNonNull(domainEventPublisher);
    }

    public User registerCitizen(RegisterUserCommand command) {
        String rawPassword = command.password();

        if (rawPassword == null || rawPassword.isBlank()) {
            throw new IllegalArgumentException("Password must not be empty");
        }

        if (rawPassword.length() < 8) {
            throw new IllegalArgumentException("Password must contain at least 8 characters");
        }

        EmailAddress emailAddress = new EmailAddress(command.email());

        if (userRepository.existsByEmail(emailAddress)) {
            throw new EmailAlreadyRegisteredException();
        }

        String passwordHash = passwordHasher.hash(rawPassword);

        User user = new User(
                UUID.randomUUID(),
                command.firstName(),
                command.lastName(),
                emailAddress,
                passwordHash,
                UserRole.CITIZEN);

        userRepository.save(user);

        domainEventPublisher.publishAll(user.pullDomainEvents());

        return user;
    }

    public User login(String email, String rawPassword) {
        if (email == null || email.isBlank() || rawPassword == null || rawPassword.isBlank()) {
            throw new IllegalArgumentException("Email and password must not be empty");
        }

        EmailAddress emailAddress;

        try {
            emailAddress = new EmailAddress(email);
        } catch (IllegalArgumentException exception) {
            throw new InvalidCredentialsException();
        }

        User user = userRepository.findByEmail(emailAddress).orElseThrow(InvalidCredentialsException::new);

        boolean passwordMatches = passwordHasher.matches(rawPassword, user.getPasswordHash());

        if (!passwordMatches || user.getAccountStatus() != AccountStatus.ACTIVE) {
            throw new InvalidCredentialsException();
        }

        return user;
    }

    public synchronized void deactivateUser(DeactivateUserCommand command) {
        UUID userId = command.userId();
        UUID actingUserId = command.actingUserId();

        Objects.requireNonNull(actingUserId, "Acting user ID must not be null");

        if (actingUserId.equals(userId)) {
            throw new SelfDeactivationException();
        }

        User user = findUserOrThrow(userId);

        ensureAnotherActiveAdminExists(user);

        user.deactivate();
        userRepository.save(user);
    }

    public synchronized void activateUser(ActivateUserCommand command) {
        User user = findUserOrThrow(command.userId());
        user.activate();
        userRepository.save(user);
    }

    public synchronized void changeUserRole(ChangeUserRoleCommand command) {
        User user = findUserOrThrow(command.userId());
        UserRole newRole = command.newRole();

        if (newRole == null) {
            throw new IllegalArgumentException("Role must not be null");
        }

        if (newRole != UserRole.ADMIN) {
            ensureAnotherActiveAdminExists(user);
        }

        user.changeRole(newRole);
        userRepository.save(user);
    }

    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    public User findByEmail(String email) {
        EmailAddress emailAddress = new EmailAddress(email);

        return userRepository.findByEmail(emailAddress).orElseThrow(UserNotFoundException::new);
    }

    public void updateOwnName(UpdateOwnNameCommand command) {
        User user = findUserOrThrow(command.userId());
        user.updateName(command.firstName(), command.lastName());
        userRepository.save(user);
    }

    private User findUserOrThrow(UUID userId) {
        return userRepository.findById(userId).orElseThrow(UserNotFoundException::new);
    }

    private boolean isActiveAdmin(User user) {
        return user.getRole() == UserRole.ADMIN && user.getAccountStatus() == AccountStatus.ACTIVE;
    }

    private void ensureAnotherActiveAdminExists(User targetUser) {
        if (isActiveAdmin(targetUser) && !userRepository.existsAnotherActiveAdmin(targetUser.getId())) {
            throw new LastActiveAdminException();
        }
    }

    public User findById(UUID userId) {
        return findUserOrThrow(userId);
    }
}
