package com.lms.examservice.repository;

import com.lms.examservice.model.Question;
import com.lms.examservice.enums.DifficultyLevel;
import com.lms.examservice.enums.QuestionType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

@Repository
public interface QuestionRepository extends JpaRepository<Question, Long> {

    List<Question> findByTopicIgnoreCase(String topic);

    List<Question> findByDifficulty(DifficultyLevel difficulty);

    List<Question> findByType(QuestionType type);

    List<Question> findByTopicIgnoreCaseAndDifficultyAndType(String topic, DifficultyLevel difficulty, QuestionType type);

    @Query("""
       SELECT DISTINCT q
       FROM Question q
       LEFT JOIN FETCH q.codingTestCases
       WHERE q.id IN :ids
       """)
    List<Question> findAllWithTestCases(@Param("ids") List<Long> ids);
    List<Question> findAllByCreatedBy(String createdBy);
    List<Question> findByTypeAndCreatedBy(QuestionType type, String createdBy);
    List<Question> findAllByOrganizationId(String organizationId);
    List<Question> findByTypeAndOrganizationId(QuestionType type, String organizationId);
    List<Question> findAllByQuestionBankId(Long questionBankId);
}
