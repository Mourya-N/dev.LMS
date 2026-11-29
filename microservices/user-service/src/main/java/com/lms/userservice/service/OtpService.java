package com.lms.userservice.service;

import com.lms.userservice.client.NotificationClient;
import com.lms.userservice.dto.NotificationRequest;
import com.lms.userservice.exception.UserServiceException;
import com.lms.userservice.repository.UserRepository;
import com.lms.userservice.util.OtpUtil;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.time.Duration;

@Service
@Slf4j  // FIX: added — enables proper exception logging
public class OtpService {

    // FIX: extracted Redis key prefixes as constants — single source of truth
    private static final String OTP_PREFIX       = "otp:";
    private static final String VERIFIED_PREFIX  = "verified:";
    private static final String RATE_LIMIT_PREFIX = "otp:ratelimit:";
    private static final int    MAX_OTP_ATTEMPTS  = 3;
    private static final Duration OTP_TTL         = Duration.ofMinutes(5);
    private static final Duration VERIFIED_TTL    = Duration.ofMinutes(10);
    private static final Duration RATE_LIMIT_TTL  = Duration.ofMinutes(15);

    private final OtpUtil otpUtil;
    private final RedisTemplate<String, Object> redisTemplate;
    private final NotificationClient notificationClient;
    private final UserRepository userRepository;

    public OtpService(
            OtpUtil otpUtil,
            @Qualifier("otpRedisTemplate") RedisTemplate<String, Object> redisTemplate,
            NotificationClient notificationClient,
            UserRepository userRepository
    ) {
        this.otpUtil = otpUtil;
        this.redisTemplate = redisTemplate;
        this.notificationClient = notificationClient;
        this.userRepository = userRepository;
    }

    public String generateAndSendOtp(String mobile) {
        if (userRepository.existsByMobile(mobile)) {
            log.warn("OTP requested for already registered mobile={}", mobile);
            throw new UserServiceException("Mobile number is already registered.");
        }
        checkRateLimit(mobile);  // FIX: added rate limiting — prevents SMS bombing
        try {
            String otp = otpUtil.generateOtp();
            redisTemplate.opsForValue().set(OTP_PREFIX + mobile, otp, OTP_TTL);
            sendOtpSms(mobile, "Your LMS OTP is: " + otp + ". It is valid for 5 minutes.");
            return otp;
        } catch (Exception e) {
            // FIX: actually log the exception — critical for production observability
            log.error("Failed to generate/send OTP for mobile={}", mobile, e);
            throw new UserServiceException("Internal error while sending OTP.");
        }
    }

    public boolean verifyOtp(String mobile, String inputOtp) {
        String key = OTP_PREFIX + mobile;
        Object rawOtp = redisTemplate.opsForValue().get(key);

        // GOOD: pattern matching instanceof — null-safe and readable
        if (rawOtp instanceof String storedOtp && storedOtp.equals(inputOtp)) {
            redisTemplate.opsForValue().set(VERIFIED_PREFIX + mobile, "true", VERIFIED_TTL);
            // GOOD: delete OTP immediately after use — prevents replay attacks
            redisTemplate.delete(key);
            return true;
        }

        return false;
    }

    public void requestResetOtp(String mobile) {
        // 1. Check if user exists
        userRepository.findByMobile(mobile)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));

        checkRateLimit(mobile);  // FIX: added rate limiting

        // 2. FIX: use injected OtpUtil — eliminates duplicate logic and Math.random() inconsistency
        String otp = otpUtil.generateOtp();

        // 3. Store in Redis for 5 minutes
        redisTemplate.opsForValue().set(OTP_PREFIX + mobile, otp, OTP_TTL);

        // 4. Send SMS
        sendOtpSms(mobile, "Your LMS password reset OTP is: " + otp + ". It is valid for 5 minutes.");
    }

    // ── Private helpers ──────────────────────────────────────────────────────

    /**
     * FIX: rate limiter — max 3 OTP requests per mobile per 15-minute window.
     * Uses Redis increment + TTL to implement a sliding count without Lua scripting.
     */
    private void checkRateLimit(String mobile) {
        String key = RATE_LIMIT_PREFIX + mobile;
        Long count = redisTemplate.opsForValue().increment(key);
        if (count == 1) {
            // Set TTL only on the first increment to define the window
            redisTemplate.expire(key, RATE_LIMIT_TTL);
        }
        if (count != null && count > MAX_OTP_ATTEMPTS) {
            log.warn("OTP rate limit exceeded for mobile={}", mobile);
            throw new UserServiceException("Too many OTP requests. Please try again in 15 minutes.");
        }
    }

    /**
     * FIX: extracted repeated NotificationRequest building into a single helper.
     */
    private void sendOtpSms(String mobile, String message) {
        NotificationRequest req = new NotificationRequest();
        req.setTo(mobile);
        req.setMessage(message);
        notificationClient.sendSms(req);
    }
}