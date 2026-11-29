package com.lms.communityservice.controller;

import com.lms.communityservice.client.UserClient;
import com.lms.communityservice.client.AdminClient;
import com.lms.communityservice.dto.DocumentRequest;
import com.lms.communityservice.dto.UserResponse;
import com.lms.communityservice.dto.AdminDTO;
import com.lms.communityservice.model.Document;
import com.lms.communityservice.service.DocumentService;
import com.lms.communityservice.util.JwtUtil;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/community/documents")
public class DocumentController {

    @Autowired
    private DocumentService documentService;

    @Autowired
    private UserClient userClient;

    @Autowired
    private AdminClient adminClient;

    @Autowired
    private JwtUtil jwtUtil;

    @PostMapping
    public ResponseEntity<Document> shareDocument(
            @RequestBody DocumentRequest request,
            @RequestHeader("Authorization") String token) {
        String userId = jwtUtil.extractUserId(token);
        String orgId = jwtUtil.extractOrgId(token);
        
        String userName = "Admin";
        boolean isNumeric = userId.chars().allMatch(Character::isDigit);
        if (isNumeric) {
            try {
                UserResponse user = userClient.getUserById(Long.parseLong(userId));
                if (user != null) {
                    userName = user.getName();
                }
            } catch (Exception e) {
                // Ignore
            }
        } else {
            try {
                AdminDTO admin = adminClient.getAdminByIdInternal(userId);
                if (admin != null) {
                    userName = admin.getName();
                }
            } catch (Exception e) {
                // Ignore
            }
        }

        Document document = documentService.shareDocument(request, orgId, userName);
        return ResponseEntity.ok(document);
    }

    @GetMapping
    public ResponseEntity<List<Document>> getDocuments(
            @RequestHeader("Authorization") String token) {
        String orgId = jwtUtil.extractOrgId(token);
        List<Document> list = documentService.getDocuments(orgId);
        return ResponseEntity.ok(list);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteDocument(
            @PathVariable("id") Long id,
            @RequestHeader("Authorization") String token) {
        String orgId = jwtUtil.extractOrgId(token);
        documentService.deleteDocument(id, orgId);
        return ResponseEntity.noContent().build();
    }
}
