package com.lms.examservice.dto;

import lombok.Data;

@Data
public class ProctoringLogRequestDTO {
    private Long examAttemptId;
    private String violationType;   // e.g. "FACE_VIOLATION", "TAB_SWITCH", "VOICE_DETECTED"
    private String imageUrl;        // Optional: Cloudinary URL of captured photo
    private Integer tabSwitchCount;
    private Integer faceViolationCount;
    private Integer voiceViolationCount;
    private Boolean terminated;
    private String terminationReason;
}
