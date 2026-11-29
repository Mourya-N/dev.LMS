package com.lms.certificateservice.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.w3c.dom.Text;

import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name ="certificates")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Certificate {

        @Id
        @Column(columnDefinition = "CHAR(36)")
        private String id;
        private Long userId;
        private String courseId;
        @Column(columnDefinition = "TEXT")
        private String url;
        private LocalDate issueDate;
        private boolean approvedByAdmin;

        @PrePersist
        public void generateId() {
                if (this.id == null) {
                        this.id = UUID.randomUUID().toString();
                }
        }
}
