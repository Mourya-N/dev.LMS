package com.lms.certificateservice.repository;

import com.lms.certificateservice.model.Certificate;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface CertificateRepository extends JpaRepository<Certificate, String>
 {
        List<Certificate> findByUserId(Long userId);
        List<Certificate> findByCourseId(String courseId);

    Optional<Certificate> findByUserIdAndCourseId(Long userId, String courseId);
    Optional<Certificate> findById(String certId);
    Optional<Certificate> findByUrl(String url);
    List<Certificate> findByApprovedByAdminFalse();
}

