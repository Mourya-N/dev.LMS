package com.lms.codinglabs.modules.lab.service;

import com.lms.codinglabs.modules.lab.repository.LabRepository;
import com.lms.codinglabs.shared.enums.LabStatus;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
@Slf4j
public class LabStatusScheduler {

    private final LabRepository labRepository;

    @Scheduled(fixedDelay = 60000) // every 60 seconds
    @Transactional
    public void updateLabStatuses() {
        LocalDateTime now = LocalDateTime.now();

        // Mark expired labs as ENDED
        var expiredLabs = labRepository.findExpiredLabs(now);
        if (!expiredLabs.isEmpty()) {
            expiredLabs.forEach(lab -> lab.setStatus(LabStatus.ENDED));
            labRepository.saveAll(expiredLabs);
            log.info("Marked {} labs as ENDED", expiredLabs.size());
        }

        // Mark upcoming labs as ACTIVE
        var labsToActivate = labRepository.findLabsToActivate(now);
        if (!labsToActivate.isEmpty()) {
            labsToActivate.forEach(lab -> lab.setStatus(LabStatus.ACTIVE));
            labRepository.saveAll(labsToActivate);
            log.info("Activated {} labs", labsToActivate.size());
        }
    }
}
