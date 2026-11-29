package com.lms.storageservice.controller;

import com.lms.storageservice.service.CloudflareSyncService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/sync")
public class SyncController {

    @Autowired
    private CloudflareSyncService syncService;

    @PostMapping("/{mediaType}")
    public ResponseEntity<String> syncUploads(@PathVariable String mediaType) {
        syncService.syncDashboardUploads(mediaType);
        return ResponseEntity.ok("Sync completed for " + mediaType);
    }
}
