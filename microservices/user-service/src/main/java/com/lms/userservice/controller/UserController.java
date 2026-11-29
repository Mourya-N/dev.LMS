package com.lms.userservice.controller;

import com.lms.userservice.dto.*;
import com.lms.userservice.model.User;
import com.lms.userservice.service.UserService;
//import org.hibernate.mapping.List;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import com.lms.userservice.client.StudentClient;
import lombok.extern.slf4j.Slf4j;
import java.util.List;


import java.util.Map;

@RestController
@RequestMapping("/api/users")
@Slf4j
public class UserController {

    @Autowired
    private UserService userService;
    private final StudentClient studentClient;

    public UserController(StudentClient studentClient) {
        this.studentClient = studentClient;
    }

    @GetMapping("/test")
    public ResponseEntity<String> test(){
        return ResponseEntity.ok("Test Successfull");
    }

    /**
     * This method is called by admin-service for adding students in users.
     *
     * @param dto
     * @return
     */
    @PostMapping("/save")
    public ResponseEntity<?> save(@Valid @RequestBody StudentDTO dto) {
        try {
            User savedUser = userService.saveStudent(dto);
            return ResponseEntity.ok(savedUser);
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Error: " + e.getMessage());
        }
    }

    /**
     * This method will be called after otp verification - otp based sign-up
     * @param request
     * @return
     */
    @PostMapping("/register")
    public ResponseEntity<String> register(@Valid @RequestBody RegisterRequest request) {
        try {
            userService.registerUser(request);
            return ResponseEntity.ok("User registered successfully");
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (Exception e) {
            return ResponseEntity.internalServerError().body("Error: " + e.getMessage());
        }
    }

   @PostMapping("/register-student")
   public ResponseEntity<String> registerStudent1(@RequestBody RegisterRequest request, @RequestHeader("Authorization") String authorization) {
        try {
            StudentDTO studentDTO = studentClient.registerStudent(request, authorization);
            log.info("StudentDTO Response: {}", studentDTO);
            log.info("StudentDTO inserted via admin-service sync");
            return ResponseEntity.ok("successfully register");
        } catch (feign.FeignException e) {
            log.error("FeignException from admin-service: {}", e.contentUTF8());
            return ResponseEntity.status(e.status() > 0 ? e.status() : 500).body(e.contentUTF8());
        } catch (Exception e) {
            log.error("Exception during registerStudent: {}", e.getMessage());
            return ResponseEntity.internalServerError().body("Error: " + e.getMessage());
        }
   }

    @PostMapping("/bulk-create")
    public ResponseEntity<?> bulkCreateUsers(@Valid @RequestBody List<StudentDTO> students) {
        List<User> savedUsers = userService.saveBulkUsers(students);
        return ResponseEntity.ok(savedUsers);
    }

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(
            @Valid @RequestBody LoginRequest request,
            jakarta.servlet.http.HttpServletResponse response) {
        LoginResponse loginResponse = userService.login(request);

        org.springframework.http.ResponseCookie resCookie = org.springframework.http.ResponseCookie.from("refreshToken", loginResponse.getRefreshToken())
                .httpOnly(true)
                .secure(true)
                .sameSite("None")
                .path("/")
                .maxAge(15 * 24 * 60 * 60) // 15 days
                .build();
        response.addHeader(org.springframework.http.HttpHeaders.SET_COOKIE, resCookie.toString());

        loginResponse.setRefreshToken(""); // blank refresh token in response body

        return ResponseEntity.ok(loginResponse);
    }

    @PostMapping("/refresh-token")
    public ResponseEntity<String> refreshToken(
            @CookieValue(name = "refreshToken", required = false) String refreshToken,
            @RequestBody Map<String, String> body) {
        String email = body.get("email");
        if (email == null) {
            return ResponseEntity.badRequest().body("Missing email");
        }
        if (refreshToken == null) {
            return ResponseEntity.status(401).body("Missing refresh token cookie");
        }

        String token = userService.refreshAccessToken(email, refreshToken);
        return ResponseEntity.ok(token);
    }

    @PostMapping("/logout")
    public ResponseEntity<String> logout(
            @Valid @RequestBody Map<String, String> body,
            jakarta.servlet.http.HttpServletResponse response) {
        String email = body.get("email");
        if (email == null) {
            return ResponseEntity.badRequest().body("Email is required");
        }
        userService.logout(email);

        org.springframework.http.ResponseCookie resCookie = org.springframework.http.ResponseCookie.from("refreshToken", "")
                .httpOnly(true)
                .secure(true)
                .sameSite("None")
                .path("/")
                .maxAge(0)
                .build();
        response.addHeader(org.springframework.http.HttpHeaders.SET_COOKIE, resCookie.toString());

        return ResponseEntity.ok("Logged out successfully");
    }

    @PostMapping("/oauth-login")
    public ResponseEntity<?> oauthLogin(
            @RequestBody Map<String, String> body,
            jakarta.servlet.http.HttpServletResponse response) {
        String provider = body.get("provider");
        String idToken = body.get("idToken");
        if (provider == null || idToken == null) {
            return ResponseEntity.badRequest().body("Missing provider or idToken");
        }
        try {
            com.lms.userservice.dto.LoginResponse loginResponse = userService.oauthLogin(provider, idToken);

            org.springframework.http.ResponseCookie resCookie = org.springframework.http.ResponseCookie.from("refreshToken", loginResponse.getRefreshToken())
                    .httpOnly(true)
                    .secure(true)
                    .sameSite("None")
                    .path("/")
                    .maxAge(15 * 24 * 60 * 60)
                    .build();
            response.addHeader(org.springframework.http.HttpHeaders.SET_COOKIE, resCookie.toString());

            loginResponse.setRefreshToken(""); // never expose refresh token in body
            return ResponseEntity.ok(loginResponse);
        } catch (org.springframework.security.core.userdetails.UsernameNotFoundException e) {
            return ResponseEntity.status(403).body(e.getMessage());
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(e.getMessage());
        } catch (IllegalStateException e) {
            return ResponseEntity.status(403).body(e.getMessage());
        }
    }

    @PostMapping("/reset-password")
    public ResponseEntity<String> resetPassword(@Valid @RequestBody ResetPasswordRequest request) {
        userService.resetPassword(request);
        return ResponseEntity.ok("Password reset successful");
    }

    @PutMapping("/change-password")
    public ResponseEntity<String> changePassword(@Valid @RequestBody ChangePasswordRequest request, Authentication authentication) {
        String email = authentication.getName(); // extracted from JWT
        userService.changePassword(email, request);
        return ResponseEntity.ok("Password changed successfully");
    }

    @PutMapping("/update-profile")
    public ResponseEntity<String> updateProfile(@Valid @RequestBody UpdateProfileRequest request,
                                                Authentication authentication) {
        String email = authentication.getName(); // Extracted from JWT
        userService.updateUserProfile(email, request);
        return ResponseEntity.ok("Profile updated successfully");
    }

    @PostMapping(value = "/upload-resume", consumes = org.springframework.http.MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<?> uploadResume(
            @RequestParam("file") org.springframework.web.multipart.MultipartFile file,
            Authentication authentication,
            @RequestHeader("Authorization") String authorization) {
        try {
            String email = authentication.getName();
            UserResponse updatedUser = userService.uploadAndParseResume(email, file, authorization);
            return ResponseEntity.ok(updatedUser);
        } catch (Exception e) {
            log.error("Failed to process resume upload: ", e);
            return ResponseEntity.status(500).body("Error processing resume: " + e.getMessage());
        }
    }

    @GetMapping("/students")
    public ResponseEntity<List<UserResponse>> getAllStudents() {
        log.info("REST request to fetch all students");
        return ResponseEntity.ok(userService.getAllStudents());
    }

    @GetMapping("/{userId}")
    public ResponseEntity<UserResponse> getUserById(@PathVariable Long userId) {
        UserResponse userResponse = userService.getUserById(userId);
        return ResponseEntity.ok(userResponse);
    }

    @DeleteMapping("/{userId}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long userId) {
        log.info("Deleting user with ID: {}", userId);
        userService.deleteUser(userId);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/email/{email}")
    public ResponseEntity<UserResponse> getUserByEmail(@PathVariable String email) {
        UserResponse userResponse = userService.getUserByEmail(email);
        return ResponseEntity.ok(userResponse);
    }

    @GetMapping("/organization/{organizationId}")
    public ResponseEntity<List<User>> getUsersByOrganization(@PathVariable String organizationId) {
        return ResponseEntity.ok(userService.getUsersByOrganizationId(organizationId));
    }

    @PostMapping("/request-reset-password")
    public ResponseEntity<Map<String, String>> requestResetPassword(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        userService.requestResetPassword(email);
        java.util.Map<String, String> response = new java.util.HashMap<>();
        response.put("message", "Password reset link sent to your email.");
        return ResponseEntity.ok(response);
    }

    @PostMapping("/reset-password-email")
    public ResponseEntity<Map<String, String>> resetPasswordEmail(@RequestBody Map<String, String> request) {
        String token = request.get("token");
        String newPassword = request.get("newPassword");
        userService.resetPasswordWithToken(token, newPassword);
        java.util.Map<String, String> response = new java.util.HashMap<>();
        response.put("message", "Password has been reset successfully.");
        return ResponseEntity.ok(response);
    }

    @PostMapping("/request-reset-otp-email")
    public ResponseEntity<Map<String, String>> requestResetOtpEmail(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        userService.requestResetPasswordEmailOtp(email);
        java.util.Map<String, String> response = new java.util.HashMap<>();
        response.put("message", "Password reset OTP sent to your email.");
        return ResponseEntity.ok(response);
    }

    @PostMapping("/verify-reset-otp-email")
    public ResponseEntity<Map<String, String>> verifyResetOtpEmail(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        String otp = request.get("otp");
        userService.verifyResetPasswordOtp(email, otp);
        java.util.Map<String, String> response = new java.util.HashMap<>();
        response.put("message", "OTP verified successfully.");
        return ResponseEntity.ok(response);
    }

    @PostMapping("/reset-password-email-otp")
    public ResponseEntity<Map<String, String>> resetPasswordEmailOtp(@RequestBody Map<String, String> request) {
        String email = request.get("email");
        String newPassword = request.get("newPassword");
        userService.resetPasswordEmailOtp(email, newPassword);
        java.util.Map<String, String> response = new java.util.HashMap<>();
        response.put("message", "Password has been reset successfully.");
        return ResponseEntity.ok(response);
    }

    @PutMapping("/{userId}/xp")
    public ResponseEntity<Void> updateUserXp(@PathVariable Long userId, @RequestParam("xp") Integer xp) {
        userService.updateUserXp(userId, xp);
        return ResponseEntity.ok().build();
    }

    @GetMapping("/leaderboard")
    public ResponseEntity<List<UserResponse>> getLeaderboard(@RequestParam(value = "organizationId", required = false) String organizationId) {
        return ResponseEntity.ok(userService.getLeaderboard(organizationId));
    }
}
