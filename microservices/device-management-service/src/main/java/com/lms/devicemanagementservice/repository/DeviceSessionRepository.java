package com.lms.devicemanagementservice.repository;

import com.lms.devicemanagementservice.model.DeviceSession;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;
import java.util.List;

public interface DeviceSessionRepository extends JpaRepository<DeviceSession, Long> {
    Optional<DeviceSession> findByUserIdAndActive(Long userId, boolean active);
    List<DeviceSession> findByUserIdAndActiveTrue(Long userId);
    Optional<DeviceSession> findByUserIdAndDeviceIdAndActive(Long userId, String deviceId, boolean active);
}
