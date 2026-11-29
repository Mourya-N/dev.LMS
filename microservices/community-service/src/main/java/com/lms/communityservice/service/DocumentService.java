package com.lms.communityservice.service;

import com.lms.communityservice.dto.DocumentRequest;
import com.lms.communityservice.model.Document;
import com.lms.communityservice.repository.DocumentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class DocumentService {

    @Autowired
    private DocumentRepository documentRepository;

    @Transactional
    public Document shareDocument(DocumentRequest request, String organizationId, String userName) {
        Document doc = new Document();
        doc.setTitle(request.getTitle());
        doc.setDescription(request.getDescription());
        doc.setSharedBy(userName);
        doc.setFileType(request.getFileType() != null ? request.getFileType() : "PDF");
        doc.setFileUrl(request.getFileUrl());
        doc.setOrganizationId(organizationId);
        return documentRepository.save(doc);
    }

    @Transactional(readOnly = true)
    public List<Document> getDocuments(String organizationId) {
        return documentRepository.findByOrganizationIdOrderByCreatedAtDesc(organizationId);
    }

    @Transactional
    public void deleteDocument(Long id, String organizationId) {
        Document doc = documentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Document not found"));
        if (!doc.getOrganizationId().equals(organizationId)) {
            throw new SecurityException("Cannot delete document from another organization");
        }
        documentRepository.delete(doc);
    }
}
