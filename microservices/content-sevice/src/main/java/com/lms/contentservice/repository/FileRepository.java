package com.lms.contentservice.repository;

import com.lms.contentservice.model.File;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface FileRepository extends JpaRepository<File, String> {
    List<File> findByContentId(String contentId);
}
