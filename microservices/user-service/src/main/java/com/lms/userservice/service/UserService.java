package com.lms.userservice.service;

import com.lms.userservice.client.NotificationClient;
import com.lms.userservice.client.StudentClient;
import com.lms.userservice.client.StorageClient;
import com.lms.userservice.client.DeviceClient;
import com.lms.userservice.exception.DeviceConflictException;
import com.lms.userservice.dto.*;
import com.lms.userservice.util.OtpUtil;
import com.lms.userservice.enums.ProfileType;
import com.lms.userservice.model.User;
import com.lms.userservice.repository.UserRepository;
import com.lms.userservice.util.FileExtractionUtil;
import com.lms.userservice.util.ResumeParserUtil;
import io.jsonwebtoken.security.Keys;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import io.jsonwebtoken.Jwts;

import java.util.Optional;
import java.util.Collection;
import java.util.List;
import feign.FeignException;
import java.util.UUID;
import lombok.extern.slf4j.Slf4j;

import java.nio.charset.StandardCharsets;
import java.security.Key;
import java.util.Date;
import java.util.Map;
import java.util.concurrent.TimeUnit;
import java.util.stream.Collectors;

import org.springframework.kafka.core.KafkaTemplate;
import com.lms.userservice.dto.NotificationEvent;

@Service
@Slf4j
public class UserService {

    private final UserRepository userRepository;
    private final RedisTemplate<String, String> redisTemplate;
    private final PasswordEncoder passwordEncoder;
    private final NotificationClient notificationClient;
    private final StudentClient studentClient;
    private final KafkaTemplate<String, Object> kafkaTemplate;
    private final OtpUtil otpUtil;
    private final StorageClient storageClient;
    private final DeviceClient deviceClient;
    private final OAuthVerifierService oAuthVerifierService;

    public UserService(UserRepository userRepository,
                       RedisTemplate<String, String> redisTemplate,
                       PasswordEncoder passwordEncoder,
                       NotificationClient notificationClient,
                       StudentClient studentClient,
                       KafkaTemplate<String, Object> kafkaTemplate,
                       OtpUtil otpUtil,
                       StorageClient storageClient,
                       DeviceClient deviceClient,
                       OAuthVerifierService oAuthVerifierService) {
        this.userRepository = userRepository;
        this.redisTemplate = redisTemplate;
        this.passwordEncoder = passwordEncoder;
        this.notificationClient = notificationClient;
        this.studentClient = studentClient;
        this.kafkaTemplate = kafkaTemplate;
        this.otpUtil = otpUtil;
        this.storageClient = storageClient;
        this.deviceClient = deviceClient;
        this.oAuthVerifierService = oAuthVerifierService;
    }

    @Value("${jwt.secret}")
    private String jwtSecret;

    @Value("${app.default.admin-id}")
    private String defaultAdminId;

    @Value("${app.default.org-id}")
    private String defaultOrgId;

    public void registerUser(RegisterRequest request) {
        // Check if mobile is verified
        String verified = redisTemplate.opsForValue().get("verified:" + request.getMobile());
        if (!"true".equals(verified)) {
            throw new IllegalStateException("Mobile number not verified via OTP");
        }

        // Check if email or mobile already registered
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalArgumentException("Email is already registered");
        }

        if (userRepository.existsByMobile(request.getMobile())) {
            throw new IllegalArgumentException("Mobile number is already registered");
        }

        User user = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .mobile(request.getMobile())
                .createdByAdminId(defaultAdminId)
                .organizationId(defaultOrgId)
                .password(passwordEncoder.encode(request.getPassword()))
                .build();

        userRepository.save(user);
        log.info("New user registered: mobile={}", request.getMobile());

        // Optionally delete OTP keys after registration
        // redisTemplate.delete("otp:" + request.getMobile());
        redisTemplate.delete("verified:" + request.getMobile());
    }

    /** Safely converts a nullable mode string to LearningMode, defaulting to ONLINE. */
    private com.lms.userservice.enums.LearningMode parseLearningMode(String mode) {
        if (mode == null || mode.isBlank()) return com.lms.userservice.enums.LearningMode.ONLINE;
        try {
            return com.lms.userservice.enums.LearningMode.valueOf(mode.toUpperCase());
        } catch (IllegalArgumentException e) {
            return com.lms.userservice.enums.LearningMode.ONLINE;
        }
    }

    public User saveStudent(StudentDTO dto) {
        log.info("inside save method {}" + dto);

        if (userRepository.existsByEmail(dto.getEmail())) {
            throw new IllegalArgumentException("Email is already registered");
        }

        if (userRepository.existsByMobile(dto.getMobile())) {
            throw new IllegalArgumentException("Mobile number is already registered");
        }

        User user = User.builder()
                .id(dto.getId())
                .name(dto.getName())
                .email(dto.getEmail())
                .mobile(dto.getMobile())
                .password(dto.getPassword())
                .createdByAdminId(dto.getCreatedByAdminId())
                .organizationId(dto.getOrganizationId())
                .restricted(dto.isRestricted())
                .allowedCourseId(dto.getAllowedCourseId())
                .learningMode(parseLearningMode(dto.getLearningMode()))
                .build();
        User saved = userRepository.save(user);
        log.info("added successfully");
        return saved;
    }

    public List<User> saveBulkUsers(List<StudentDTO> students) {
        List<User> users = students.stream()
                .map(dto -> User.builder()
                        .id(dto.getId())
                        .name(dto.getName())
                        .email(dto.getEmail())
                        .mobile(dto.getMobile())
                        .password(dto.getPassword())
                        .createdByAdminId(dto.getCreatedByAdminId())
                        .organizationId(dto.getOrganizationId())
                        .restricted(dto.isRestricted())
                        .allowedCourseId(dto.getAllowedCourseId())
                        .learningMode(parseLearningMode(dto.getLearningMode()))
                        .build())
                .collect(Collectors.toList());

        return userRepository.saveAll(users);
    }

    public LoginResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new UsernameNotFoundException("Invalid email"));

        if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
            throw new BadCredentialsException("Invalid password");
        }

        // Single device login check
        if (request.getDeviceId() != null && !request.getDeviceId().trim().isEmpty()) {
            DeviceCheckRequest checkRequest = DeviceCheckRequest.builder()
                    .userId(user.getId())
                    .deviceUsername(user.getName())
                    .deviceId(request.getDeviceId())
                    .deviceType(request.getDeviceType() != null ? request.getDeviceType() : "Unknown Browser")
                    .deviceCompany(request.getDeviceCompany() != null ? request.getDeviceCompany() : "Unknown Manufacturer")
                    .location(request.getLocation() != null ? request.getLocation() : "Unknown Location")
                    .force(request.isForce())
                    .build();
            try {
                DeviceCheckResponse deviceResponse = deviceClient.checkDevice(checkRequest);
                if (deviceResponse != null && !deviceResponse.isAllowed()) {
                    throw new DeviceConflictException(deviceResponse);
                }
            } catch (feign.FeignException e) {
                log.error("Feign exception during device session check", e);
                if (e.status() == 409) {
                    String content = e.contentUTF8();
                    try {
                        com.fasterxml.jackson.databind.ObjectMapper mapper = new com.fasterxml.jackson.databind.ObjectMapper();
                        mapper.registerModule(new com.fasterxml.jackson.datatype.jsr310.JavaTimeModule());
                        DeviceCheckResponse deviceResponse = mapper.readValue(content, DeviceCheckResponse.class);
                        throw new DeviceConflictException(deviceResponse);
                    } catch (DeviceConflictException dce) {
                        throw dce;
                    } catch (Exception ex) {
                        log.error("Failed to parse device conflict response body", ex);
                    }
                }
            } catch (DeviceConflictException dce) {
                throw dce;
            } catch (Exception e) {
                log.error("Unexpected exception during device check", e);
            }
        }

        String insertUserId = user.getId().toString();
        String organizationId = user.getOrganizationId();
        String createdByAdminId = user.getCreatedByAdminId();
        // Access Token (short-lived) - 40 mins
        Key key = Keys.hmacShaKeyFor(jwtSecret.getBytes(StandardCharsets.UTF_8));
        String accessToken = Jwts.builder()
                .setSubject(user.getEmail())
                .claim("role", "USER")
                .claim("userId", insertUserId)
                .claim("organizationId", organizationId)
                .claim("createdByAdminId", createdByAdminId)
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + 40L * 60 * 1000)) // 40 min
                .signWith(key)
                .compact();

        // Refresh Token (UUID) – valid 15 days
        String refreshToken = UUID.randomUUID().toString();
        redisTemplate.opsForValue().set("refresh:" + user.getEmail(), refreshToken, 15, TimeUnit.DAYS);

        return new LoginResponse(accessToken, user.getEmail(), user.getName(), refreshToken);
    }

    public String refreshAccessToken(String email, String incomingRefreshToken) {
        String storedToken = redisTemplate.opsForValue().get("refresh:" + email);

        if (storedToken == null || !storedToken.equals(incomingRefreshToken)) {
            throw new IllegalStateException("Invalid or expired refresh token");
        }

        // 2. Get user from DB (or cache)
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new IllegalStateException("User not found"));

        // Generate new access token (short-lived) - 40 mins
        Key key = Keys.hmacShaKeyFor(jwtSecret.getBytes(StandardCharsets.UTF_8));
        return Jwts.builder()
                .setSubject(email)
                .claim("role", "USER")
                .claim("userId", user.getId())
                .claim("organizationId", user.getOrganizationId())
                .claim("createdByAdminId", user.getCreatedByAdminId())
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + 40L * 60 * 1000)) // 40 mins
                .signWith(key)
                .compact();
    }

    public void logout(String email) {
        redisTemplate.delete("refresh:" + email);
        userRepository.findByEmail(email).ifPresent(user -> {
            try {
                deviceClient.logoutDevice(user.getId());
            } catch (Exception e) {
                log.error("Failed to terminate device session on logout for user: {}", user.getId(), e);
            }
        });
    }

    /**
     * Handles OAuth SSO login for both Google and Microsoft.
     * IMPORTANT: This does NOT create new users — only existing registered users can log in via OAuth.
     */
    public LoginResponse oauthLogin(String provider, String idToken) {
        // 1. Verify the token with the provider and extract the email
        String email;
        if ("google".equalsIgnoreCase(provider)) {
            email = oAuthVerifierService.verifyGoogleToken(idToken);
        } else if ("microsoft".equalsIgnoreCase(provider)) {
            email = oAuthVerifierService.verifyMicrosoftToken(idToken);
        } else {
            throw new IllegalArgumentException("Unsupported OAuth provider: " + provider);
        }

        // 2. Check that this email is already registered — NO new account creation
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new org.springframework.security.core.userdetails.UsernameNotFoundException(
                        "This email (" + email + ") is not registered. Please contact your administrator."));

        if (!user.isActive()) {
            throw new IllegalStateException("Your account has been deactivated. Please contact support.");
        }

        // 3. Issue access token + refresh token (same as password login)
        Key key = Keys.hmacShaKeyFor(jwtSecret.getBytes(StandardCharsets.UTF_8));
        String accessToken = Jwts.builder()
                .setSubject(user.getEmail())
                .claim("role", "USER")
                .claim("userId", user.getId().toString())
                .claim("organizationId", user.getOrganizationId())
                .claim("createdByAdminId", user.getCreatedByAdminId())
                .setIssuedAt(new Date())
                .setExpiration(new Date(System.currentTimeMillis() + 40L * 60 * 1000)) // 40 min
                .signWith(key)
                .compact();

        String refreshToken = UUID.randomUUID().toString();
        redisTemplate.opsForValue().set("refresh:" + user.getEmail(), refreshToken, 15, TimeUnit.DAYS);

        log.info("OAuth login successful for email: {} via {}", email, provider);
        return new LoginResponse(accessToken, user.getEmail(), user.getName(), refreshToken);
    }

    public void resetPassword(ResetPasswordRequest request) {
        // 1. Verify OTP
        String storedOtp = redisTemplate.opsForValue().get("otp:" + request.getMobile());
        if (storedOtp == null || !storedOtp.equals(request.getOtp())) {
            throw new IllegalArgumentException("Invalid or expired OTP");
        }

        // 2. Find user
        User user = userRepository.findByMobile(request.getMobile())
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));

        // 3. Update password
        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);

        // 4. Clear OTP
        redisTemplate.delete("otp:" + request.getMobile());
        redisTemplate.delete("verified:" + request.getMobile());
    }

    public void changePassword(String email, ChangePasswordRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new IllegalArgumentException("Current password is incorrect");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }

    public void updateUserProfile(String email, UpdateProfileRequest request) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));

        user.setName(request.getName());
        user.setProfileType(request.getProfileType());
        user.setBio(request.getBio());
        user.setCollegeName(request.getCollegeName());
        user.setSkills(request.getSkills());
        user.setLinkedinUrl(request.getLinkedinUrl());
        user.setGithubUrl(request.getGithubUrl());
        user.setResumeUrl(request.getResumeUrl());
        user.setProfilePictureUrl(request.getProfilePictureUrl());
        user.setInterests(request.getInterests());

        // Detailed profile fields (Naukri style)
        user.setGender(request.getGender());
        user.setDateOfBirth(request.getDateOfBirth());
        user.setPreferredJobType(request.getPreferredJobType());
        user.setPreferredLocation(request.getPreferredLocation());
        user.setAvailabilityToWork(request.getAvailabilityToWork());

        // Element collection lists are overwritten directly
        if (user.getEducationHistory() != null) {
            user.getEducationHistory().clear();
            if (request.getEducationHistory() != null) {
                user.getEducationHistory().addAll(request.getEducationHistory());
            }
        } else {
            user.setEducationHistory(request.getEducationHistory());
        }

        if (user.getInternships() != null) {
            user.getInternships().clear();
            if (request.getInternships() != null) {
                user.getInternships().addAll(request.getInternships());
            }
        } else {
            user.setInternships(request.getInternships());
        }

        if (user.getProjects() != null) {
            user.getProjects().clear();
            if (request.getProjects() != null) {
                user.getProjects().addAll(request.getProjects());
            }
        } else {
            user.setProjects(request.getProjects());
        }

        if (user.getLanguages() != null) {
            user.getLanguages().clear();
            if (request.getLanguages() != null) {
                user.getLanguages().addAll(request.getLanguages());
            }
        } else {
            user.setLanguages(request.getLanguages());
        }

        if (user.getCertifications() != null) {
            user.getCertifications().clear();
            if (request.getCertifications() != null) {
                user.getCertifications().addAll(request.getCertifications());
            }
        } else {
            user.setCertifications(request.getCertifications());
        }

        if (user.getCompetitiveExams() != null) {
            user.getCompetitiveExams().clear();
            if (request.getCompetitiveExams() != null) {
                user.getCompetitiveExams().addAll(request.getCompetitiveExams());
            }
        } else {
            user.setCompetitiveExams(request.getCompetitiveExams());
        }

        if (request.getProfileType() == ProfileType.FRESHER) {
            user.setYearOfStudy(request.getYearOfStudy());
            user.setYearOfPassing(request.getYearOfPassing());

            user.setTotalExperienceInYears(null);
            user.setCurrentCompany(null);
            user.setCurrentJobTitle(null);
            user.setPreviousCompany(null);
            user.setPreviousJobTitle(null);

        } else if (request.getProfileType() == ProfileType.EXPERIENCED) {
            user.setTotalExperienceInYears(request.getTotalExperienceInYears());
            user.setCurrentCompany(request.getCurrentCompany());
            user.setCurrentJobTitle(request.getCurrentJobTitle());
            user.setPreviousCompany(request.getPreviousCompany());
            user.setPreviousJobTitle(request.getPreviousJobTitle());

            user.setYearOfStudy(null);
            user.setYearOfPassing(null);
        }

        userRepository.save(user);
    }

    public void deleteUser(Long userId) {
        if (!userRepository.existsById(userId)) {
            throw new RuntimeException("User not found with ID: " + userId);
        }
        userRepository.deleteById(userId);
        log.info("Deleted user from user-service with ID: {}", userId);
    }

    public List<UserResponse> getAllStudents() {
        return userRepository.findAll().stream()
                .map(this::mapToUserResponse)
                .collect(Collectors.toList());
    }

    public UserResponse getUserById(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with ID: " + userId));

        // Convert to DTO or response
        return mapToUserResponse(user);
    }

    public UserResponse getUserByEmail(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found with email: " + email));
        return mapToUserResponse(user);
    }

    private UserResponse mapToUserResponse(User user) {
        UserResponse response = new UserResponse();
        response.setId(user.getId());
        response.setName(user.getName());
        response.setEmail(user.getEmail());
        response.setProfileType(user.getProfileType());
        response.setCollegeName(user.getCollegeName());
        response.setMobile(user.getMobile());
        response.setBio(user.getBio());
        response.setLinkedinUrl(user.getLinkedinUrl());
        response.setGithubUrl(user.getGithubUrl());
        response.setSkills(user.getSkills());
        response.setResumeUrl(user.getResumeUrl());
        response.setProfilePictureUrl(user.getProfilePictureUrl());
        response.setInterests(user.getInterests());
        response.setYearOfStudy(user.getYearOfStudy());
        response.setYearOfPassing(user.getYearOfPassing());
        response.setTotalExperienceInYears(user.getTotalExperienceInYears());
        response.setCurrentCompany(user.getCurrentCompany());
        response.setCurrentJobTitle(user.getCurrentJobTitle());
        response.setPreviousCompany(user.getPreviousCompany());
        response.setPreviousJobTitle(user.getPreviousJobTitle());
        response.setOrganizationId(user.getOrganizationId());
        response.setRestricted(user.isRestricted());
        response.setAllowedCourseId(user.getAllowedCourseId());
        response.setLearningMode(user.getLearningMode() != null ? user.getLearningMode().name() : "ONLINE");
        response.setXp(user.getXp());
        response.setCreatedAt(user.getCreatedAt());

        // Detailed profile fields (Naukri style)
        response.setGender(user.getGender());
        response.setDateOfBirth(user.getDateOfBirth());
        response.setPreferredJobType(user.getPreferredJobType());
        response.setPreferredLocation(user.getPreferredLocation());
        response.setAvailabilityToWork(user.getAvailabilityToWork());
        response.setEducationHistory(user.getEducationHistory());
        response.setInternships(user.getInternships());
        response.setProjects(user.getProjects());
        response.setLanguages(user.getLanguages());
        response.setCertifications(user.getCertifications());
        response.setCompetitiveExams(user.getCompetitiveExams());

        return response;
    }

    public List<User> getUsersByOrganizationId(String organizationId) {
        return userRepository.findByOrganizationId(organizationId);
    }

    @org.springframework.transaction.annotation.Transactional
    public void requestResetPassword(String email) {
        User user = userRepository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new UsernameNotFoundException("User not found with email: " + email));
        
        String token = UUID.randomUUID().toString();
        user.setResetToken(token);
        user.setResetTokenExpiry(java.time.LocalDateTime.now().plusMinutes(15));
        userRepository.save(user);
        
        String resetLink = "http://localhost:5173/reset-password?token=" + token + "&email=" + user.getEmail() + "&role=STUDENT";
        
        NotificationEvent event = NotificationEvent.builder()
                .type(NotificationEvent.NotificationType.EMAIL)
                .recipientEmail(user.getEmail())
                .recipientName(user.getName())
                .recipientId(user.getId() != null ? user.getId().toString() : null)
                .subject("Password Reset Request")
                .message("Hello " + user.getName() + ",\n\nYou requested a password reset. Please click the link below to reset your password. This link is valid for 15 minutes:\n\n" + resetLink + "\n\nIf you did not request this, please ignore this email.")
                .link(resetLink)
                .build();
        kafkaTemplate.send("lms-notifications", event);
        log.info("Requested password reset link for student: {}", user.getEmail());
    }

    @org.springframework.transaction.annotation.Transactional
    public void resetPasswordWithToken(String token, String newPassword) {
        User user = userRepository.findByResetToken(token)
                .orElseThrow(() -> new IllegalArgumentException("Invalid or expired reset token"));
        
        if (user.getResetTokenExpiry().isBefore(java.time.LocalDateTime.now())) {
            throw new IllegalArgumentException("Reset token has expired");
        }
        
        user.setPassword(passwordEncoder.encode(newPassword));
        user.setResetToken(null);
        user.setResetTokenExpiry(null);
        userRepository.save(user);
        log.info("Successfully reset password for student: {}", user.getEmail());
    }

    public void requestResetPasswordEmailOtp(String email) {
        User user = userRepository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new UsernameNotFoundException("User not found with email: " + email));
        
        String otp = otpUtil.generateOtp();
        redisTemplate.opsForValue().set("otp-email:" + user.getEmail(), otp, 5, TimeUnit.MINUTES);
        
        NotificationEvent event = NotificationEvent.builder()
                .type(NotificationEvent.NotificationType.EMAIL)
                .recipientEmail(user.getEmail())
                .recipientName(user.getName())
                .recipientId(user.getId() != null ? user.getId().toString() : null)
                .subject("Password Reset OTP Verification")
                .message("Hello " + user.getName() + ",\n\nYour LMS password reset OTP is: " + otp + ". This OTP is valid for 5 minutes.\n\nIf you did not request this, please ignore this email.")
                .build();
        kafkaTemplate.send("lms-notifications", event);
        log.info("Requested dashboard password reset OTP for student: {}", user.getEmail());
    }

    public void verifyResetPasswordOtp(String email, String otp) {
        String key = "otp-email:" + email.trim().toLowerCase();
        String storedOtp = redisTemplate.opsForValue().get(key);
        if (storedOtp == null || !storedOtp.equals(otp)) {
            throw new IllegalArgumentException("Invalid or expired OTP");
        }
        // Set verified flag for 10 minutes
        redisTemplate.opsForValue().set("verified-email:" + email.trim().toLowerCase(), "true", 10, TimeUnit.MINUTES);
        redisTemplate.delete(key);
        log.info("Successfully verified email OTP for dashboard password reset for user: {}", email);
    }

    @org.springframework.transaction.annotation.Transactional
    public void resetPasswordEmailOtp(String email, String newPassword) {
        String verifiedKey = "verified-email:" + email.trim().toLowerCase();
        String verified = redisTemplate.opsForValue().get(verifiedKey);
        if (!"true".equals(verified)) {
            throw new IllegalArgumentException("Email verification required or expired");
        }
        
        User user = userRepository.findByEmail(email.trim().toLowerCase())
                .orElseThrow(() -> new UsernameNotFoundException("User not found with email: " + email));
        
        user.setPassword(passwordEncoder.encode(newPassword));
        userRepository.save(user);
        redisTemplate.delete(verifiedKey);
        log.info("Successfully reset password via dashboard email OTP for student: {}", user.getEmail());
    }

    public UserResponse uploadAndParseResume(String email, MultipartFile file, String authorization) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found: " + email));

        // 1. Extract text
        String extractedText = "";
        try {
            extractedText = FileExtractionUtil.extractText(file);
        } catch (Exception e) {
            log.error("Failed to extract text from resume: ", e);
            throw new IllegalArgumentException("Failed to extract text from resume: " + e.getMessage());
        }

        // 2. Parse and Populate fields
        try {
            ResumeParserUtil.parseAndPopulateUser(extractedText, user);
        } catch (Exception e) {
            log.error("Failed to parse resume fields: ", e);
        }

        // 3. Upload file via Feign client
        try {
            org.springframework.http.ResponseEntity<Map<String, Object>> response = storageClient.uploadFile(file, authorization);
            if (response.getStatusCode().is2xxSuccessful() && response.getBody() != null) {
                String url = (String) response.getBody().get("url");
                if (url != null) {
                    user.setResumeUrl(url);
                }
            }
        } catch (Exception e) {
            log.error("Failed to upload resume to storage-service via Feign client: ", e);
        }

        User savedUser = userRepository.save(user);
        return mapToUserResponse(savedUser);
    }

    public void updateUserXp(Long userId, Integer xpDiff) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new org.springframework.security.core.userdetails.UsernameNotFoundException("User not found: " + userId));
        user.setXp((user.getXp() == null ? 0 : user.getXp()) + xpDiff);
        userRepository.save(user);
        log.info("Updated XP for user ID {}: diff={}, total={}", userId, xpDiff, user.getXp());
    }

    public List<UserResponse> getLeaderboard(String organizationId) {
        List<User> users;
        if (organizationId != null && !organizationId.trim().isEmpty()) {
            users = userRepository.findAllByOrganizationIdOrderByXpDesc(organizationId);
        } else {
            users = userRepository.findAllByOrderByXpDesc();
        }
        return users.stream()
                .map(this::mapToUserResponse)
                .collect(Collectors.toList());
    }
}
