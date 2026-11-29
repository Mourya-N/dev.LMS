package com.lms.codinglabs.config;

import com.lms.codinglabs.modules.problem.repository.ProblemRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequiredArgsConstructor
public class HealthController {

    private final ProblemRepository problemRepository;

    /**
     * GET /health
     * Returns service status and database connectivity.
     * Accessible without authentication (permitted in SecurityConfig).
     */
    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        Map<String, Object> status = new LinkedHashMap<>();
        status.put("service", "coding-labs-service");
        status.put("status", "UP");
        status.put("timestamp", LocalDateTime.now().toString());

        try {
            long count = problemRepository.count();
            status.put("database", "UP");
            status.put("totalProblems", count);
        } catch (Exception e) {
            status.put("database", "DOWN");
            status.put("error", e.getMessage());
        }

        return ResponseEntity.ok(status);
    }
}
