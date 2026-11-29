package com.lms.adminservice.repository;

import com.lms.adminservice.model.Admin;
import com.lms.adminservice.model.Organization;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface OrganizationRepository extends JpaRepository<Organization, String> {

    Optional<Organization> findByName(String name);

    Optional<Organization> findByDomain(String domain);

    boolean existsByName(String name);

    boolean existsByDomain(String domain);

}
