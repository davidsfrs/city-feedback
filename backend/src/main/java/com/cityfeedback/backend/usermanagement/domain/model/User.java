package com.cityfeedback.backend.usermanagement.domain.model;

import com.cityfeedback.backend.common.domain.events.DomainEvent;
import com.cityfeedback.backend.common.security.UserRole;
import com.cityfeedback.backend.usermanagement.domain.events.UserRegisteredEvent;
import com.cityfeedback.backend.usermanagement.domain.valueobjects.EmailAddress;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.UUID;

public class User {

    private static final int MAX_NAME_LENGTH = 100;

    private final UUID id;
    private String firstName;
    private String lastName;
    private final EmailAddress email;
    private final String passwordHash;
    private UserRole role;
    private AccountStatus accountStatus;

    private final List<DomainEvent> domainEvents = new ArrayList<>();

    public User(
            UUID id,
            String firstName,
            String lastName,
            EmailAddress email,
            String passwordHash,
            UserRole role
    ) {
        if (id == null) {
            throw new IllegalArgumentException("ID must not be null");
        }
        if (firstName == null || firstName.isBlank()) {
            throw new IllegalArgumentException("First name must not be empty");
        }
        if (lastName == null || lastName.isBlank()) {
            throw new IllegalArgumentException("Last name must not be empty");
        }
        if (email == null) {
            throw new IllegalArgumentException("Email must not be null");
        }
        if (passwordHash == null || passwordHash.isBlank()) {
            throw new IllegalArgumentException("Password hash must not be empty");
        }
        if (role == null) {
            throw new IllegalArgumentException("Role must not be null");
        }

        this.id = id;
        this.firstName = validateName(firstName, "First name");
        this.lastName = validateName(lastName, "Last name");
        this.email = email;
        this.passwordHash = passwordHash;
        this.role = role;
        this.accountStatus = AccountStatus.ACTIVE;

        registerEvent(new UserRegisteredEvent(
                this.id,
                LocalDateTime.now()
        ));
    }

    public UUID getId() {
        return id;
    }

    public String getFirstName() {
        return firstName;
    }

    public String getLastName() {
        return lastName;
    }

    public EmailAddress getEmail() {
        return email;
    }

    public String getPasswordHash() {
        return passwordHash;
    }

    public UserRole getRole() {
        return role;
    }

    public AccountStatus getAccountStatus() {
        return accountStatus;
    }

    public void deactivate() {
        this.accountStatus = AccountStatus.INACTIVE;
    }

    public void activate() {
        this.accountStatus = AccountStatus.ACTIVE;
    }

    public void changeRole(UserRole newRole) {
        if (newRole == null) {
            throw new IllegalArgumentException("Role must not be null");
        }

        this.role = newRole;
    }

    public void updateName(String firstName, String lastName) {
        String validatedFirstName = validateName(firstName, "First name");
        String validatedLastName = validateName(lastName, "Last name");

        this.firstName = validatedFirstName;
        this.lastName = validatedLastName;
    }

    private String validateName(String name, String fieldName) {
        String normalizedName = name.trim();

        if (normalizedName.length() > MAX_NAME_LENGTH) {
            throw new IllegalArgumentException(
                    fieldName + " must not exceed "
                            + MAX_NAME_LENGTH + " characters"
            );
        }

        return normalizedName;
    }

    private void registerEvent(DomainEvent event) {
        domainEvents.add(event);
    }

    public List<DomainEvent> getDomainEvents() {
        return Collections.unmodifiableList(domainEvents);
    }

    public List<DomainEvent> pullDomainEvents() {
        List<DomainEvent> events = List.copyOf(domainEvents);
        domainEvents.clear();

        return events;
    }
}