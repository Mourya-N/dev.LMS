package com.lms.examservice.repository;

import com.lms.examservice.model.QuestionBank;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface QuestionBankRepository extends JpaRepository<QuestionBank, Long> {
    List<QuestionBank> findAllByOrganizationId(String organizationId);
    List<QuestionBank> findAllByCourseId(String courseId);
    List<QuestionBank> findAllByOrganizationIdAndCourseId(String organizationId, String courseId);
    List<QuestionBank> findAllByCourseIdIn(List<String> courseIds);
    List<QuestionBank> findAllByOrganizationIdAndCourseIdIn(String organizationId, List<String> courseIds);

    @org.springframework.data.jpa.repository.Query("SELECT DISTINCT qb.courseId FROM QuestionBank qb JOIN qb.questions q WHERE qb.organizationId = :organizationId")
    List<String> findCourseIdsWithQuestionsByOrganizationId(@org.springframework.data.repository.query.Param("organizationId") String organizationId);

    @org.springframework.data.jpa.repository.Query("SELECT DISTINCT qb.courseId FROM QuestionBank qb JOIN qb.questions q")
    List<String> findCourseIdsWithQuestions();
}
