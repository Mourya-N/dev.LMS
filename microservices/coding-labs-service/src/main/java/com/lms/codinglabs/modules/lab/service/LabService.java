package com.lms.codinglabs.modules.lab.service;

import com.lms.codinglabs.modules.lab.dto.*;
import com.lms.codinglabs.shared.dto.PageResponse;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.UUID;

public interface LabService {

    // Student endpoints
    List<LabProgressDTO> getLabsForStudent(String userId, String batchId);

    LabProgressDTO getLabProgress(UUID labId, String userId);

    boolean isLabActive(UUID labId);

    // Admin endpoints
    PageResponse<LabSummaryDTO> getAllLabs(String search, Pageable pageable);

    LabDTO getLabById(UUID id);

    LabDTO createLab(LabCreateRequest request, String createdBy);

    LabDTO updateLab(UUID id, LabUpdateRequest request);

    void deleteLab(UUID id);

    LabDTO addProblemsToLab(UUID labId, AddProblemsToLabRequest request);

    void removeProblemFromLab(UUID labId, UUID problemId);

    LabDTO reorderLabProblems(UUID labId, ReorderLabProblemsRequest request);

    // Internal — called by submission service after a submission is accepted
    void updateStudentProgress(UUID labId, String userId,
                                UUID problemId, Integer score);
}
