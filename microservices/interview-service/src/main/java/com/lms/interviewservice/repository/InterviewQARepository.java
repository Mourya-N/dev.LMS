package com.lms.interviewservice.repository;

import com.lms.interviewservice.entity.InterviewQA;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InterviewQARepository extends JpaRepository<InterviewQA, Long> {
    List<InterviewQA> findBySessionId(Long sessionId);
}
