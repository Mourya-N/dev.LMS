package com.lms.progressservice.exception;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

@ResponseStatus(HttpStatus.BAD_REQUEST)
public class ProgressException extends  RuntimeException{
    public ProgressException(String message) {
        super(message);
    }
}
