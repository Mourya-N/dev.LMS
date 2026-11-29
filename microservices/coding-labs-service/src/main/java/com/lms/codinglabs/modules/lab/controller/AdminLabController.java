package com.lms.codinglabs.modules.lab.controller;

import com.lms.codinglabs.modules.lab.dto.*;
import com.lms.codinglabs.modules.lab.service.LabService;
import com.lms.codinglabs.shared.dto.ApiResponse;
import com.lms.codinglabs.shared.dto.PageResponse;
import com.lms.codinglabs.shared.security.UserPrincipal;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.http.*;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/admin/coding-labs/labs")
@RequiredArgsConstructor
public class AdminLabController {

    private final LabService labService;

    @GetMapping
    public ResponseEntity<ApiResponse<PageResponse<LabSummaryDTO>>> getAllLabs(
            @RequestParam(required = false) String search,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Pageable pageable = PageRequest.of(page, size,
            Sort.by("createdAt").descending());

        return ResponseEntity.ok(ApiResponse.success(
            labService.getAllLabs(search, pageable)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<LabDTO>> getLab(
            @PathVariable UUID id) {
        return ResponseEntity.ok(
            ApiResponse.success(labService.getLabById(id)));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<LabDTO>> createLab(
            @Valid @RequestBody LabCreateRequest request,
            @AuthenticationPrincipal UserPrincipal principal) {

        return ResponseEntity.status(HttpStatus.CREATED)
            .body(ApiResponse.success("Lab created successfully",
                labService.createLab(request, principal.getName())));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<LabDTO>> updateLab(
            @PathVariable UUID id,
            @Valid @RequestBody LabUpdateRequest request) {

        return ResponseEntity.ok(ApiResponse.success(
            "Lab updated successfully",
            labService.updateLab(id, request)));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteLab(
            @PathVariable UUID id) {
        labService.deleteLab(id);
        return ResponseEntity.ok(
            ApiResponse.success("Lab deleted", null));
    }

    @PostMapping("/{id}/problems")
    public ResponseEntity<ApiResponse<LabDTO>> addProblems(
            @PathVariable UUID id,
            @Valid @RequestBody AddProblemsToLabRequest request) {

        return ResponseEntity.ok(ApiResponse.success(
            "Problems added to lab",
            labService.addProblemsToLab(id, request)));
    }

    @DeleteMapping("/{id}/problems/{problemId}")
    public ResponseEntity<ApiResponse<Void>> removeProblem(
            @PathVariable UUID id,
            @PathVariable UUID problemId) {

        labService.removeProblemFromLab(id, problemId);
        return ResponseEntity.ok(
            ApiResponse.success("Problem removed from lab", null));
    }

    @PatchMapping("/{id}/problems/reorder")
    public ResponseEntity<ApiResponse<LabDTO>> reorderProblems(
            @PathVariable UUID id,
            @Valid @RequestBody ReorderLabProblemsRequest request) {

        return ResponseEntity.ok(ApiResponse.success(
            "Problems reordered",
            labService.reorderLabProblems(id, request)));
    }
}
