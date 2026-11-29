package com.lms.storageservice.repository;

import com.lms.storageservice.model.OrgStorageLimit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface OrgStorageLimitRepository extends JpaRepository<OrgStorageLimit, Long> {
    Optional<OrgStorageLimit> findByOrganizationId(String organizationId);
}
