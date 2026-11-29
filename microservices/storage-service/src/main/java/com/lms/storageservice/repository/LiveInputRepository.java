// src/main/java/com/lms/storageservice/repository/LiveInputRepository.java
package com.lms.storageservice.repository;

import com.lms.storageservice.model.LiveInput;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface LiveInputRepository extends JpaRepository<LiveInput, Long> {
    Optional<LiveInput> findByClassId(Long classId);
    Optional<LiveInput> findByUid(String uid);
    List<LiveInput> findByUidContaining(String uidPart);
    void deleteByUid(String uid);
    List<LiveInput> findByOrganizationIdOrderByCreatedAtDesc(String organizationId);
}
