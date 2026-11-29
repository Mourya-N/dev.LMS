// src/main/java/com/lms/storageservice/model/LiveChatMessage.java
package com.lms.storageservice.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.Instant;

@Entity
@Table(name = "live_chat_messages")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LiveChatMessage {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long classId;
    private String senderId;     // student/instructor userId
    private String senderName;
    private String content;      // text or emoji
    private String type;         // MESSAGE / EMOJI / SYSTEM
    private Instant sentAt;
}
