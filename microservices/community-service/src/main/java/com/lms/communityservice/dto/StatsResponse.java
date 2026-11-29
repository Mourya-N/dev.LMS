package com.lms.communityservice.dto;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.util.List;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class StatsResponse {
    private Long totalPosts;
    private Long activeMembers;
    private Long postsToday;
    private List<ContributorDto> topContributors;

    @Data
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ContributorDto {
        private String id;
        private String name;
        private String avatar;
        private Long posts;
    }
}
