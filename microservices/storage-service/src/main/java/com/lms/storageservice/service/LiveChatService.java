
package com.lms.storageservice.service;

import com.lms.storageservice.model.LiveChatMessage;
import com.lms.storageservice.repository.LiveChatRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.concurrent.ConcurrentHashMap;

@Service
@RequiredArgsConstructor
public class LiveChatService {

    private final LiveChatRepository repo;
    private final ConcurrentHashMap<Long, ConcurrentHashMap<String, Instant>> activeUsersMap = new ConcurrentHashMap<>();

    public void updatePresence(Long classId, String userId) {
        if (classId == null || userId == null || userId.trim().isEmpty()) return;
        activeUsersMap.computeIfAbsent(classId, k -> new ConcurrentHashMap<>())
                .put(userId, Instant.now());
    }

    public int getActiveViewerCount(Long classId) {
        if (classId == null) return 0;
        ConcurrentHashMap<String, Instant> classUsers = activeUsersMap.get(classId);
        if (classUsers == null) return 0;

        Instant threshold = Instant.now().minusSeconds(30); // 30 seconds expiry
        classUsers.entrySet().removeIf(entry -> entry.getValue().isBefore(threshold));

        return classUsers.size();
    }

    public LiveChatMessage saveMessage(Long classId, String senderId, String senderName, String content, String type) {
        LiveChatMessage msg = LiveChatMessage.builder()
                .classId(classId)
                .senderId(senderId)
                .senderName(senderName)
                .content(content)
                .type(type)
                .sentAt(Instant.now())
                .build();
        return repo.save(msg);
    }

    public List<LiveChatMessage> getMessagesForClass(Long classId) {
        return repo.findByClassIdOrderBySentAtAsc(classId);
    }

    public void deleteMessage(Long id) {
        repo.deleteById(id);
    }

    public void clearChat(Long classId) {
        repo.findByClassIdOrderBySentAtAsc(classId).forEach(repo::delete);
    }
}

