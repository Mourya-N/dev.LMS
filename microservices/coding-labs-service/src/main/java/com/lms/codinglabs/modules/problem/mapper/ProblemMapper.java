package com.lms.codinglabs.modules.problem.mapper;

import com.lms.codinglabs.modules.problem.dto.*;
import com.lms.codinglabs.modules.problem.entity.Problem;
import com.lms.codinglabs.modules.problem.entity.ProblemExample;
import com.lms.codinglabs.modules.problem.entity.TestCase;
import org.mapstruct.*;

import java.util.List;
import java.util.stream.Collectors;

@Mapper(componentModel = "spring", nullValuePropertyMappingStrategy = NullValuePropertyMappingStrategy.IGNORE)
public interface ProblemMapper {

    // ─── Summary DTO ──────────────────────────────────────────────────────────

    @Mapping(target = "userStatus", ignore = true)
    ProblemSummaryDTO toSummaryDTO(Problem problem);

    List<ProblemSummaryDTO> toSummaryDTOList(List<Problem> problems);

    // ─── Full Detail DTO ──────────────────────────────────────────────────────

    /**
     * Maps a Problem entity to a full ProblemDTO.
     * visibleTestCases is populated via expression to filter only visible ones.
     */
    @Mapping(target = "visibleTestCases", expression = "java(toVisibleTestCaseDTOs(problem))")
    ProblemDTO toDTO(Problem problem);

    // ─── Sub-entity mappings ──────────────────────────────────────────────────

    TestCaseDTO toTestCaseDTO(TestCase testCase);

    List<TestCaseDTO> toTestCaseDTOList(List<TestCase> testCases);

    ProblemExampleDTO toExampleDTO(ProblemExample example);

    List<ProblemExampleDTO> toExampleDTOList(List<ProblemExample> examples);

    // ─── Create entity from request ───────────────────────────────────────────

    /**
     * Maps ProblemCreateRequest to Problem entity.
     * testCases and examples are handled manually in the service layer.
     * acceptanceRate, totalSubmissions, totalAccepted are system-managed.
     */
    @Mapping(target = "testCases", ignore = true)
    @Mapping(target = "examples", ignore = true)
    @Mapping(target = "acceptanceRate", ignore = true)
    @Mapping(target = "totalSubmissions", ignore = true)
    @Mapping(target = "totalAccepted", ignore = true)
    Problem toEntity(ProblemCreateRequest request);

    // ─── Update entity from request (null-safe) ───────────────────────────────

    /**
     * Updates an existing Problem entity from ProblemUpdateRequest.
     * Null fields in the request are ignored (NullValuePropertyMappingStrategy.IGNORE).
     * testCases and examples are handled manually in the service layer.
     */
    @Mapping(target = "testCases", ignore = true)
    @Mapping(target = "examples", ignore = true)
    @Mapping(target = "acceptanceRate", ignore = true)
    @Mapping(target = "totalSubmissions", ignore = true)
    @Mapping(target = "totalAccepted", ignore = true)
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    void updateEntityFromRequest(ProblemUpdateRequest request, @MappingTarget Problem problem);


    // ─── Helpers ──────────────────────────────────────────────────────────────

    /**
     * Returns only visible test cases — invoked via MapStruct expression in toDTO().
     */
    default List<TestCaseDTO> toVisibleTestCaseDTOs(Problem problem) {
        if (problem.getTestCases() == null) return List.of();
        return problem.getTestCases().stream()
                .filter(tc -> Boolean.TRUE.equals(tc.getIsVisible()))
                .map(this::toTestCaseDTO)
                .collect(Collectors.toList());
    }
}
