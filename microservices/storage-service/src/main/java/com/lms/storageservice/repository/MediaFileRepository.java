

package com.lms.storageservice.repository;

import com.lms.storageservice.model.MediaFile;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MediaFileRepository extends JpaRepository<MediaFile, Long> {
    boolean existsByCloudflareId(String cloudflareId);

    Optional<MediaFile> findByCloudflareId(String cloudflareId);
    List<MediaFile> findByOrganizationIdAndMediaType(String organizationId, String mediaType);
    List<MediaFile> findByCourseIdAndMediaType(String courseId, String mediaType);
    List<MediaFile> findByOrganizationId(String organizationId);
    List<MediaFile> findByMediaType(String mediaType);

    @org.springframework.data.jpa.repository.Query("SELECT m FROM MediaFile m WHERE m.organizationId = :orgId AND m.mediaType = 'VIDEO' " +
           "AND (:courseTag IS NULL OR m.courseTag = :courseTag) " +
           "AND (:subjectTag IS NULL OR m.subjectTag = :subjectTag) " +
           "AND (:topicTag IS NULL OR m.topicTag = :topicTag) " +
           "AND (:search IS NULL OR LOWER(m.fileName) LIKE LOWER(CONCAT('%', :search, '%')))")
    List<MediaFile> searchVideos(@org.springframework.data.repository.query.Param("orgId") String orgId,
                                 @org.springframework.data.repository.query.Param("courseTag") String courseTag,
                                 @org.springframework.data.repository.query.Param("subjectTag") String subjectTag,
                                 @org.springframework.data.repository.query.Param("topicTag") String topicTag,
                                 @org.springframework.data.repository.query.Param("search") String search);

}
