package com.lms.adminservice.repository;

import com.lms.adminservice.dto.StudentInfo;
import com.lms.adminservice.model.Organization;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import com.lms.adminservice.model.Student;
import java.util.List;
import java.util.Optional;


@Repository
public interface StudentRepository extends JpaRepository<Student, Long> {
    long countByOrganization_Id(String organizationId);
    boolean existsByEmail(String email);
    Optional<Student> findByEmail(String email);
    List<Student> findByOrganizationId(String organizationId);
    Optional<Student> findById(Long id);
    boolean existsByPhoneNumber(String PhoneNumber);
    Optional<Student> findByPhoneNumber(String phoneNumber);

    List<Student> findByCreatedByAdminId(String adminId);

    @Query("""
    SELECT s.id AS id, s.name AS name, s.email AS email, s.phoneNumber AS phoneNumber, s.isActive AS isActive, s.allowedCourseId AS allowedCourseId
    FROM Student s
    WHERE (:orgId IS NULL OR s.organization.id = :orgId)
      AND (
          LOWER(s.name) LIKE LOWER(CONCAT('%', :query, '%')) OR 
          LOWER(s.email) LIKE LOWER(CONCAT('%', :query, '%')) OR 
          s.phoneNumber LIKE CONCAT('%', :query, '%')
      )
""")
    Page<StudentInfo> searchStudentsWithAccessControl(
            @Param("query") String query,
            @Param("orgId") String orgId,
            Pageable pageable
    );

    @Modifying
    @Query("""
    UPDATE Student s 
    SET s.isDeleted = true 
    WHERE s.email = :email 
      AND s.organization = :organization
""")
    void softDeleteByEmailAndOrg(
            @Param("email") String email,
            @Param("organization") Organization organization
    );

    @Query("""
            SELECT s 
            FROM Student s
            WHERE s.organization.id = :orgId AND s.isDeleted = false
        """)
    Page<StudentInfo> findAllByOrganizationId(String orgId, Pageable pageable);


    @Query("SELECT s FROM Student s JOIN FETCH s.organization WHERE s.email = :email")
    Optional<Student> findByEmailWithOrganization(@Param("email") String email);

}