package com.cityfeedback.backend.usermanagement.domain.repositories;

import com.cityfeedback.backend.usermanagement.domain.model.User;
import com.cityfeedback.backend.usermanagement.domain.valueobjects.EmailAddress;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface UserRepository {

    void save(User user);

    Optional<User> findById(UUID id);

    Optional<User> findByEmail(EmailAddress email);

    boolean existsByEmail(EmailAddress email);

    List<User> findAll();

    boolean existsAnotherActiveAdmin(UUID excludedUserId);
}
