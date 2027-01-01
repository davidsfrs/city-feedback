package com.cityfeedback.backend.usermanagement.domain.exceptions;

public class LastActiveAdminException extends RuntimeException {

    public LastActiveAdminException() {
        super("At least one active administrator must remain");
    }
}
