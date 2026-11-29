package com.lms.userservice.exception;

import com.lms.userservice.dto.DeviceCheckResponse;
import lombok.Getter;

@Getter
public class DeviceConflictException extends RuntimeException {
    private final DeviceCheckResponse response;

    public DeviceConflictException(DeviceCheckResponse response) {
        super(response.getMessage());
        this.response = response;
    }
}
