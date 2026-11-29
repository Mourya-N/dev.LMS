package com.lms.userservice.controller;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Component;

import java.time.Duration;

@Component
@RequiredArgsConstructor
@Slf4j
public class RedisStartupCheck {

    private final RedisTemplate<String, String> redisTemplate;

    @EventListener(ApplicationReadyEvent.class)
    public void testRedis() {
        redisTemplate.opsForValue().set("startup:test", "ok", Duration.ofSeconds(10));
        String val = redisTemplate.opsForValue().get("startup:test");
        log.info("REDIS TEST VALUE = {}", val);
    }
}
