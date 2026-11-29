package com.lms.examservice.service;

import com.theokanning.openai.completion.CompletionRequest;
import com.theokanning.openai.service.OpenAiService;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AIEvaluationService {

    private final OpenAiService openAiService;

    public EvaluationResult evaluateLongAnswer(String questionTitle, String keyAnswer, String userAnswer, int maxMarks) {
        String prompt = """
                You are a strict evaluator. Grade the student answer compared to the key answer.

                Question: %s

                Key Answer: %s

                Student Answer: %s

                Evaluate out of %d marks.

                Return in this exact format:
                MarksAwarded: <score>
                Feedback: <detailed feedback>
                """.formatted(questionTitle, keyAnswer, userAnswer, maxMarks);

        CompletionRequest request = CompletionRequest.builder()
                .model("gpt-3.5-turbo-instruct") //  Use this instead of deprecated text-davinci-003
                .prompt(prompt)
                .temperature(0.3)
                .maxTokens(500)
                .build();

        String result = openAiService.createCompletion(request)
                .getChoices()
                .get(0)
                .getText()
                .trim();

        return parseResult(result);
    }

    private EvaluationResult parseResult(String raw) {
        try {
            String[] parts = raw.split("Feedback:");
            double score = Double.parseDouble(parts[0].replace("MarksAwarded:", "").trim());
            String feedback = parts.length > 1 ? parts[1].trim() : "No feedback.";
            return new EvaluationResult(score, feedback);
        } catch (Exception e) {
            return new EvaluationResult(0, "AI evaluation failed. Needs manual review.");
        }
    }

    @Getter
    @AllArgsConstructor
    public static class EvaluationResult {
        private final double marksAwarded;
        private final String feedback;
    }
}
