package com.lms.communityservice.repository;

import com.lms.communityservice.model.Announcement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AnnouncementRepository extends JpaRepository<Announcement, Long> {
    List<Announcement> findByOrganizationIdOrderByIsPinnedDescCreatedAtDesc(String organizationId);
    List<Announcement> findByOrganizationIdAndIsPinnedTrueOrderByCreatedAtDesc(String organizationId);
}
