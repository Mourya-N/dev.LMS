package com.lms.adminservice.exception;

public class PhoneNumberAlreadyExistsException extends RuntimeException{
    public PhoneNumberAlreadyExistsException(String message) {
        super(message);
    }
}
