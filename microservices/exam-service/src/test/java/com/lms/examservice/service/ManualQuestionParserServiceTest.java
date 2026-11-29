package com.lms.examservice.service;

import com.lms.examservice.dto.QuestionRequestDTO;
import com.lms.examservice.enums.QuestionType;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.assertj.core.api.Assertions.*;

class ManualQuestionParserServiceTest {

    private ManualQuestionParserService parser;

    @BeforeEach
    void setUp() {
        parser = new ManualQuestionParserService();
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    private static final String SAMPLE_TXT = """
            Question 1 (MCQ):
            What is the capital of France?
            Options:
            A. London
            B. Berlin
            C. Paris (Correct)
            D. Madrid

            Question 2 (Long Answer):
            Explain the difference between SQL and NoSQL databases.
            Key Answer:
            SQL databases are relational and table-based, whereas NoSQL databases are non-relational and document/key-value/graph-based.

            Question 3 (Coding):
            Write a Java program to reverse a string.
            Key Answer:
            public String reverse(String s) {
                return new StringBuilder(s).reverse().toString();
            }
            Test Cases:
            Input: "hello"
            Output: "olleh" (Sample)
            Input: "world"
            Output: "dlrow"
            """;

    // ── Tests ─────────────────────────────────────────────────────────────────

    @Test
    void parsesCorrectNumberOfQuestions() {
        List<QuestionRequestDTO> result = parser.parse(SAMPLE_TXT);
        assertThat(result).hasSize(3);
    }

    @Test
    void parsesMcqWithOptionsAndCorrectFlag() {
        List<QuestionRequestDTO> result = parser.parse(SAMPLE_TXT);
        QuestionRequestDTO mcq = result.get(0);

        assertThat(mcq.getType()).isEqualTo(QuestionType.MCQ);
        assertThat(mcq.getTitle()).isEqualTo("What is the capital of France?");
        assertThat(mcq.getOptions()).hasSize(4);

        var correctOpts = mcq.getOptions().stream().filter(o -> o.isCorrect()).toList();
        assertThat(correctOpts).hasSize(1);
        assertThat(correctOpts.get(0).getOptionText()).isEqualTo("Paris");
    }

    @Test
    void parsesLongAnswerWithKeyAnswer() {
        List<QuestionRequestDTO> result = parser.parse(SAMPLE_TXT);
        QuestionRequestDTO la = result.get(1);

        assertThat(la.getType()).isEqualTo(QuestionType.LONG_ANSWER);
        assertThat(la.getTitle()).contains("SQL");
        assertThat(la.getKeyAnswer()).contains("relational");
    }

    @Test
    void parsesCodingWithTestCases() {
        List<QuestionRequestDTO> result = parser.parse(SAMPLE_TXT);
        QuestionRequestDTO coding = result.get(2);

        assertThat(coding.getType()).isEqualTo(QuestionType.CODING);
        assertThat(coding.getCodingTestCases()).hasSize(2);

        var sample = coding.getCodingTestCases().get(0);
        assertThat(sample.getInput()).isEqualTo("\"hello\"");
        assertThat(sample.getExpectedOutput()).isEqualTo("\"olleh\"");
        assertThat(sample.isSample()).isTrue();

        var nonSample = coding.getCodingTestCases().get(1);
        assertThat(nonSample.isSample()).isFalse();
    }

    @Test
    void returnsEmptyListForBlankInput() {
        assertThat(parser.parse("")).isEmpty();
        assertThat(parser.parse(null)).isEmpty();
        assertThat(parser.parse("   \n  \n  ")).isEmpty();
    }

    @Test
    void defaultsToMediumDifficultyAndTwoMarks() {
        List<QuestionRequestDTO> result = parser.parse(SAMPLE_TXT);
        result.forEach(q -> {
            assertThat(q.getDifficulty()).isNotNull();
            assertThat(q.getMarks()).isEqualTo(2);
        });
    }

    @Test
    void respectsInlineDifficultyAndMarks() {
        String text = """
                Question 1 (Subjective):
                Describe photosynthesis.
                Difficulty: HARD
                Marks: 5
                """;
        List<QuestionRequestDTO> result = parser.parse(text);
        assertThat(result).hasSize(1);
        assertThat(result.get(0).getDifficulty().name()).isEqualTo("HARD");
        assertThat(result.get(0).getMarks()).isEqualTo(5);
    }

    @Test
    void unknownTypeDefaultsToSubjective() {
        String text = """
                Question 1 (Weird Type):
                Some question here.
                """;
        List<QuestionRequestDTO> result = parser.parse(text);
        assertThat(result).hasSize(1);
        assertThat(result.get(0).getType()).isEqualTo(QuestionType.SUBJECTIVE);
    }
}
