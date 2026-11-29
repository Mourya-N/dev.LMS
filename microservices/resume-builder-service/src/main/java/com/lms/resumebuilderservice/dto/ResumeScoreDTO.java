package com.lms.resumebuilderservice.dto;

import lombok.*;
import java.util.List;
import java.util.Map;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ResumeScoreDTO {

    private int overallScore;
    private String jobRole;
    private int keywordMatchPercentage;
    private List<String> matchedKeywords;
    private List<String> missingKeywords;
    private Map<String, Integer> categoryScores;
    private List<String> suggestions;
}
