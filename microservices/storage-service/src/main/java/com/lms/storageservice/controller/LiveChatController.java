// src/main/java/com/lms/storageservice/controller/LiveChatController.java
package com.lms.storageservice.controller;

import com.lms.storageservice.model.LiveChatMessage;
import com.lms.storageservice.repository.LiveChatRepository;
import com.lms.storageservice.service.LiveChatService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;

@RestController
@RequestMapping("/api/live/chat")
@RequiredArgsConstructor
public class LiveChatController {

    private final LiveChatService chatService;
    private final LiveChatRepository repo;
    private final SimpMessagingTemplate messagingTemplate;

    // GET chat history for a class
    @GetMapping("/{classId}")
    public ResponseEntity<List<LiveChatMessage>> getChat(
            @PathVariable Long classId,
            @RequestParam(required = false) String userId
    ) {
        if (userId != null && !userId.trim().isEmpty()) {
            chatService.updatePresence(classId, userId);
        }
        return ResponseEntity.ok(chatService.getMessagesForClass(classId));
    }

    // GET active count of users watching the class
    @GetMapping("/{classId}/active-count")
    public ResponseEntity<Integer> getActiveCount(@PathVariable Long classId) {
        return ResponseEntity.ok(chatService.getActiveViewerCount(classId));
    }

    // POST test message (can use Postman) manual method
    @PostMapping("/{classId}")
    public ResponseEntity<LiveChatMessage> postMessage(
            @PathVariable Long classId,
            @RequestBody LiveChatMessage msg
    ) {
        LiveChatMessage saved = chatService.saveMessage(
                classId,
                msg.getSenderId(),
                msg.getSenderName(),
                msg.getContent(),
                msg.getType()
        );
        return ResponseEntity.ok(saved);
    }

    // DELETE one message
    @DeleteMapping("/message/{id}")
    public ResponseEntity<String> deleteMessage(@PathVariable Long id) {
        chatService.deleteMessage(id);
        return ResponseEntity.ok("Message deleted");
    }

    // DELETE all messages for class
    @DeleteMapping("/clear/{classId}")
    public ResponseEntity<String> clearChat(@PathVariable Long classId) {
        chatService.clearChat(classId);
        return ResponseEntity.ok("Chat cleared for class " + classId);
    }

    /// // websocket integration for real time communication

    // WebSocket endpoint to receive chat messages
    @MessageMapping("/real-time/{classId}")
    public void sendMessage(@DestinationVariable Long classId, LiveChatMessage message) {
        message.setSentAt(Instant.now());
        LiveChatMessage saved = repo.save(message);

        // Send to all subscribers of /topic/chat/{classId}
        messagingTemplate.convertAndSend("/topic/chat/" + classId, saved);
    }

}
