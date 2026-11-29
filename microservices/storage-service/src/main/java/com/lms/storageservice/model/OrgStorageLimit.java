package com.lms.storageservice.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "org_storage_limits")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class OrgStorageLimit {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "organization_id", nullable = false, unique = true)
    private String organizationId;

    @Column(name = "allocated_size", nullable = false)
    private Long allocatedSize; // In bytes
}
