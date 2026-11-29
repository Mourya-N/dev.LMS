package com.lms.devicemanagementservice.service;

import com.lms.devicemanagementservice.dto.DeviceCheckRequest;
import com.lms.devicemanagementservice.dto.DeviceCheckResponse;
import com.lms.devicemanagementservice.model.DeviceSession;
import com.lms.devicemanagementservice.repository.DeviceSessionRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class DeviceSessionService {

    private final DeviceSessionRepository repository;

    @Transactional
    public DeviceCheckResponse checkAndRegisterSession(DeviceCheckRequest request) {
        log.info("Checking device session for userId: {}, deviceId: {}, force: {}", 
                request.getUserId(), request.getDeviceId(), request.isForce());

        List<DeviceSession> activeSessions = repository.findByUserIdAndActiveTrue(request.getUserId());

        if (!activeSessions.isEmpty()) {
            // Find if there is a session with a DIFFERENT device ID
            DeviceSession conflictingSession = activeSessions.stream()
                    .filter(s -> !s.getDeviceId().equals(request.getDeviceId()))
                    .findFirst()
                    .orElse(null);

            if (conflictingSession != null) {
                if (request.isForce()) {
                    log.info("Force flag is true. Terminating conflicting session ID: {}", conflictingSession.getId());
                    // Deactivate all active sessions
                    for (DeviceSession session : activeSessions) {
                        session.setActive(false);
                    }
                    repository.saveAll(activeSessions);
                } else {
                    log.warn("Conflicting active session found on device ID: {}", conflictingSession.getDeviceId());
                    return DeviceCheckResponse.builder()
                            .allowed(false)
                            .status("CONFLICT")
                            .message("User is already logged in on another device.")
                            .activeDeviceType(conflictingSession.getDeviceType())
                            .activeDeviceCompany(conflictingSession.getDeviceCompany())
                            .activeDeviceUsername(conflictingSession.getDeviceUsername())
                            .activeLocation(conflictingSession.getLocation())
                            .activeLoginTime(conflictingSession.getLoginTime())
                            .build();
                }
            } else {
                // Active session is on the SAME device, let's update it
                DeviceSession currentSession = activeSessions.get(0);
                currentSession.setDeviceUsername(request.getDeviceUsername());
                currentSession.setDeviceType(request.getDeviceType());
                currentSession.setDeviceCompany(request.getDeviceCompany());
                currentSession.setLocation(request.getLocation());
                currentSession.setLoginTime(LocalDateTime.now());
                repository.save(currentSession);

                return DeviceCheckResponse.builder()
                        .allowed(true)
                        .status("ALLOWED")
                        .message("Session refreshed on same device.")
                        .build();
            }
        }

        // No active sessions, or conflicting sessions were terminated above. Create new session.
        DeviceSession newSession = DeviceSession.builder()
                .userId(request.getUserId())
                .deviceUsername(request.getDeviceUsername())
                .deviceId(request.getDeviceId())
                .deviceType(request.getDeviceType())
                .deviceCompany(request.getDeviceCompany())
                .location(request.getLocation())
                .loginTime(LocalDateTime.now())
                .active(true)
                .build();
        repository.save(newSession);

        return DeviceCheckResponse.builder()
                .allowed(true)
                .status("ALLOWED")
                .message("New device session registered successfully.")
                .build();
    }

    @Transactional
    public void terminateSession(Long userId) {
        log.info("Terminating all active sessions for userId: {}", userId);
        List<DeviceSession> activeSessions = repository.findByUserIdAndActiveTrue(userId);
        for (DeviceSession session : activeSessions) {
            session.setActive(false);
        }
        repository.saveAll(activeSessions);
    }
}
