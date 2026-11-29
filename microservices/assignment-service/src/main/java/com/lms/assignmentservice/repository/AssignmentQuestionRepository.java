package com.lms.assignmentservice.repository;

import com.lms.assignmentservice.model.AssignmentQuestion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AssignmentQuestionRepository extends JpaRepository<AssignmentQuestion, Long> {
    List<AssignmentQuestion> findByContentId(String contentId);
    List<AssignmentQuestion> findByContentIdAndPublished(String contentId, boolean published);
    List<AssignmentQuestion> findByContentIdIn(List<String> contentIds);

    @org.springframework.data.jpa.repository.Query("SELECT DISTINCT q.questionBankId FROM AssignmentQuestion q WHERE q.questionBankId IS NOT NULL")
    List<Long> findDistinctQuestionBankIds();
}
