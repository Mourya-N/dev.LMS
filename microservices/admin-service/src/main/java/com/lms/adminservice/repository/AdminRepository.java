package com.lms.adminservice.repository;

import com.lms.adminservice.model.Admin;
import com.lms.adminservice.model.Organization;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.List;

public interface AdminRepository extends JpaRepository<Admin, String> {
    Optional<Admin> findByEmail(String email);
    Optional<Admin> findByResetToken(String resetToken);
    List<Admin> findByIsApprovedFalse();
    boolean existsByEmail(String email);
    boolean existsByPhoneNumber(String phoneNumber);
    boolean existsByEmailAndIdNot(String email, String id);
    boolean existsByPhoneNumberAndIdNot(String phoneNumber, String id);

    @Query("SELECT a FROM Admin a " +
            "WHERE (:name IS NULL OR LOWER(a.name) LIKE LOWER(CONCAT('%', :name, '%'))) " +
            "AND (:email IS NULL OR LOWER(a.email) LIKE LOWER(CONCAT('%', :email, '%'))) " +
            "AND (:isApproved IS NULL OR a.isApproved = :isApproved)")
    List<Admin> search(@Param("name") String name,
                       @Param("email") String email,
                       @Param("isApproved") Boolean isApproved);

    List<Admin> findByOrganizationId(String id);
    long countByOrganizationIdAndIsApprovedTrue(String organizationId);
    void deleteByOrganizationId(String organizationId);
    long countByIsApprovedFalse();

    @Query("SELECT a.organization FROM Admin a WHERE a.id = :id")
    Organization findOrganizationByAdminId(@Param("id") String adminId);
}
