package com.cityfeedback.backend.usermanagement.domain.exceptions;

public class SelfDeactivationException extends RuntimeException {

    public SelfDeactivationException() {
        super("Administrators cannot deactivate their own account");
    }
}
