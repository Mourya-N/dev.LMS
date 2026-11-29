package com.lms.userservice.controller;

import com.lms.userservice.dto.OtpRequest;
import com.lms.userservice.dto.OtpVerifyRequest;
import com.lms.userservice.service.OtpService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
public class OtpController {

    private final OtpService otpService;

    @PostMapping("/request-otp")
    public ResponseEntity<String> requestOtp(@Valid @RequestBody OtpRequest request) {

        otpService.generateAndSendOtp(request.getMobile());
        return ResponseEntity.ok("OTP sent successfully");
    }

    @PostMapping("/verify-otp")
    public ResponseEntity<String> verifyOtp(@Valid @RequestBody OtpVerifyRequest request) {
        boolean valid = otpService.verifyOtp(request.getMobile(), request.getOtp());
        return valid
                ? ResponseEntity.ok("OTP verified")
                : ResponseEntity.badRequest().body("Invalid or expired OTP");
    }

    @PostMapping("/request-reset-otp")
    public ResponseEntity<String> requestResetOtp(@Valid @RequestBody OtpRequest request) {
        otpService.requestResetOtp(request.getMobile());
        return ResponseEntity.ok("OTP sent successfully");
    }
}
