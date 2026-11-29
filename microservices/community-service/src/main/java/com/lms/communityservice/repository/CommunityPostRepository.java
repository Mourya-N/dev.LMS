package com.lms.communityservice.repository;

import com.lms.communityservice.model.CommunityPost;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CommunityPostRepository extends JpaRepository<CommunityPost, Long> {
    List<CommunityPost> findByOrganizationIdOrderByIsPinnedDescCreatedAtDesc(String organizationId);
    List<CommunityPost> findByOrganizationIdAndContentContainingIgnoreCaseOrderByIsPinnedDescCreatedAtDesc(String organizationId, String contentQuery);
}
