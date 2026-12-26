package com.cityfeedback.backend.usermanagement.infrastructure.persistence;

import com.cityfeedback.backend.common.security.UserRole;
import com.cityfeedback.backend.usermanagement.domain.exceptions.EmailAlreadyRegisteredException;
import com.cityfeedback.backend.usermanagement.domain.model.AccountStatus;
import com.cityfeedback.backend.usermanagement.domain.valueobjects.EmailAddress;
import com.cityfeedback.backend.usermanagement.domain.model.User;
import com.cityfeedback.backend.usermanagement.domain.repositories.UserRepository;
import org.springframework.stereotype.Repository;
import java.util.HashMap;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.List;

@Repository
public class InMemoryUserRepository implements UserRepository {

    private final Map<UUID, User> users = new HashMap<>();

    @Override
    public synchronized void save(User user) {

        if (user == null) {
            throw new IllegalArgumentException(
                    "User must not be null"
            );
        }

        boolean emailAlreadyExists = users.values()
                .stream()
                .anyMatch(existingUser ->
                        existingUser.getEmail().equals(user.getEmail())
                                && !existingUser.getId().equals(user.getId())
                );

        if (emailAlreadyExists) {
            throw new EmailAlreadyRegisteredException();
        }

        users.put(user.getId(), user);
    }

    @Override
    public synchronized Optional<User> findById(UUID id) {
        return Optional.ofNullable(users.get(id));
    }

    @Override
    public synchronized Optional<User> findByEmail(EmailAddress email) {
        return users.values()
                .stream()
                .filter(user -> user.getEmail().equals(email))
                .findFirst();
    }

    @Override
    public synchronized boolean existsByEmail(EmailAddress email) {
        return users.values()
                .stream()
                .anyMatch(user -> user.getEmail().equals(email));
    }

    @Override
    public synchronized List<User> findAll() {
        return List.copyOf(users.values());
    }

    @Override
    public synchronized boolean existsAnotherActiveAdmin(UUID excludedUserId) {
        return users.values().stream()
                .filter(user -> !user.getId().equals(excludedUserId))
                .anyMatch(user ->
                        user.getRole() == UserRole.ADMIN
                                && user.getAccountStatus() == AccountStatus.ACTIVE
                );
    }
}
