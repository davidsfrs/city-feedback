package com.cityfeedback.backend.usermanagement.domain.valueobjects;

import java.util.Locale;
import java.util.regex.Pattern;

public record EmailAddress(String value) {

    private static final Pattern EMAIL_PATTERN = Pattern.compile(
            "^[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]{1,64}+@" +
                    "(?>[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?)" +
                    "(?:\\.(?>[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?))++$"
    );

    public EmailAddress {
        if (value == null) {
            throw new IllegalArgumentException(
                    "Email address must not be null"
            );
        }

        value = value.strip().toLowerCase(Locale.ROOT);

        if (value.length() > 254
                || value.contains("..")
                || !EMAIL_PATTERN.matcher(value).matches()) {
            throw new IllegalArgumentException(
                    "Invalid email address"
            );
        }
    }
}