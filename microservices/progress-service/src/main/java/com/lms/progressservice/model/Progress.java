package com.lms.progressservice.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;
import java.util.List;

@Entity
@Table(name = "progress")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Progress {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long userId;

    @Column(nullable = false)
    private String courseId;

    @Column(nullable = false)
    private String contentId;

    @ElementCollection
    @CollectionTable(
            name = "progress_modules",
            joinColumns = @JoinColumn(name = "progress_id")
    )
    @Column(name = "completed_module_ids")
    private List<String> completedModuleIds;

    private int completedModules;
    private int totalModules;
    private int percentageCompleted;

    private boolean isCompleted; // true if 100% completed
    private boolean certificateGenerated; // used to avoid duplicate generation
}
