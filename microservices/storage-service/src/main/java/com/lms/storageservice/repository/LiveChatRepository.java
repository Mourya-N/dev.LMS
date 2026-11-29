// src/main/java/com/lms/storageservice/repository/LiveChatRepository.java
package com.lms.storageservice.repository;

import com.lms.storageservice.model.LiveChatMessage;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface LiveChatRepository extends JpaRepository<LiveChatMessage, Long> {
    List<LiveChatMessage> findByClassIdOrderBySentAtAsc(Long classId);
}
