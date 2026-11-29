package com.lms.certificateservice.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class EligibilityResponse {
    private boolean eligible;
    private boolean videosCompleted;
    private boolean assignmentsCompleted;
    private boolean examsCompleted;
}
