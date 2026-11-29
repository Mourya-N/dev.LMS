package com.lms.devicemanagementservice.controller;

import com.lms.devicemanagementservice.dto.DeviceCheckRequest;
import com.lms.devicemanagementservice.dto.DeviceCheckResponse;
import com.lms.devicemanagementservice.service.DeviceSessionService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/devices")
@RequiredArgsConstructor
public class DeviceController {

    private final DeviceSessionService deviceSessionService;

    @PostMapping("/check")
    public ResponseEntity<DeviceCheckResponse> checkDevice(@RequestBody DeviceCheckRequest request) {
        DeviceCheckResponse response = deviceSessionService.checkAndRegisterSession(request);
        if ("CONFLICT".equals(response.getStatus())) {
            return ResponseEntity.status(409).body(response);
        }
        return ResponseEntity.ok(response);
    }

    @PostMapping("/logout")
    public ResponseEntity<String> logoutDevice(@RequestParam Long userId) {
        deviceSessionService.terminateSession(userId);
        return ResponseEntity.ok("All sessions terminated successfully for user: " + userId);
    }
}
