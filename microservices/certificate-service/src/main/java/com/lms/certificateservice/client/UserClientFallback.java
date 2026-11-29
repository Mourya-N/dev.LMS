package com.lms.certificateservice.client;

import com.lms.certificateservice.dto.UserResponse;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

@Component
@Slf4j
public class UserClientFallback implements UserClient {
    @Override
    public UserResponse getUserById(Long userId)
    {
        log.info("✅ enter in user fallback");
        return new UserResponse(userId, " User", "testuser@example.com", "pes");
    }
}

