package com.lms.codinglabs.modules.lab.mapper;

import com.lms.codinglabs.modules.lab.dto.*;
import com.lms.codinglabs.modules.lab.entity.*;
import org.mapstruct.*;

@Mapper(componentModel = "spring",
        unmappedTargetPolicy = ReportingPolicy.IGNORE,
        builder = @Builder(disableBuilder = true))
public interface LabMapper {

    @Mapping(target = "problemCount",
             expression = "java(lab.getLabProblems().size())")
    LabSummaryDTO toSummaryDTO(Lab lab);

    @Mapping(target = "problemCount",
             expression = "java(lab.getLabProblems().size())")
    @Mapping(target = "problems", ignore = true)
    LabDTO toDTO(Lab lab);

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "labProblems", ignore = true)
    @Mapping(target = "enrollments", ignore = true)
    @Mapping(target = "status", constant = "UPCOMING")
    Lab toEntity(LabCreateRequest request);

    @BeanMapping(nullValuePropertyMappingStrategy =
                     NullValuePropertyMappingStrategy.IGNORE)
    @Mapping(target = "id", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Mapping(target = "labProblems", ignore = true)
    @Mapping(target = "enrollments", ignore = true)
    @Mapping(target = "status", ignore = true)
    void updateEntityFromRequest(LabUpdateRequest request,
                                  @MappingTarget Lab lab);
}
