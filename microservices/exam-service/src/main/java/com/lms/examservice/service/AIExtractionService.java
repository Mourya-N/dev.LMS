package com.lms.examservice.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.lms.examservice.dto.QuestionRequestDTO;
import com.theokanning.openai.completion.CompletionRequest;
import com.theokanning.openai.service.OpenAiService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class AIExtractionService {

    private final OpenAiService openAiService;
    private final ObjectMapper objectMapper;

    public List<QuestionRequestDTO> extractQuestions(String rawText) {
        String prompt = """
                You are an expert educational content parser.
                Analyze the following raw text extracted from a file and parse it into a list of high-quality exam questions.
                
                Raw text:
                ---
                %s
                ---
                
                For each question, determine its details and output a JSON array of objects.
                Each object must match this schema:
                {
                  "title": "A short descriptive title/question text",
                  "description": "Any additional context, detailed description, or full question text",
                  "type": "One of: MCQ, CODING, SUBJECTIVE, LONG_ANSWER",
                  "difficulty": "One of: EASY, MEDIUM, HARD",
                  "topic": "The academic topic, or null if unknown",
                  "tags": ["tag1", "tag2"],
                  "options": [  // ONLY populate if type is MCQ, otherwise null/empty
                    {
                      "optionText": "Option text",
                      "correct": true or false
                    }
                  ],
                  "codingTestCases": [ // ONLY populate if type is CODING, otherwise null/empty
                    {
                      "input": "test input",
                      "expectedOutput": "expected output",
                      "isSample": true or false
                    }
                  ],
                  "keyAnswer": "For SUBJECTIVE/LONG_ANSWER this is the model answer/evaluation criteria. For MCQ, this can be the correct option text. For CODING, it can be the solution code.",
                  "marks": 2 // Default to 2 if not specified
                }
                
                Return ONLY the valid raw JSON array starting with '[' and ending with ']'. Do not include markdown code block syntax (like ```json ... ```) or any other explanation text.
                """.formatted(rawText);

        CompletionRequest request = CompletionRequest.builder()
                .model("gpt-3.5-turbo-instruct")
                .prompt(prompt)
                .temperature(0.2)
                .maxTokens(2000)
                .build();

        try {
            String resultText = openAiService.createCompletion(request)
                    .getChoices()
                    .get(0)
                    .getText()
                    .trim();

            log.info("Raw response from OpenAI: {}", resultText);

            // Clean markdown wrappers if any
            if (resultText.startsWith("```")) {
                int firstNewLine = resultText.indexOf('\n');
                int lastBackticks = resultText.lastIndexOf("```");
                if (firstNewLine != -1 && lastBackticks != -1 && lastBackticks > firstNewLine) {
                    resultText = resultText.substring(firstNewLine + 1, lastBackticks).trim();
                }
            }

            // Further clean if there is leading/trailing text outside the JSON array
            int firstBracket = resultText.indexOf('[');
            int lastBracket = resultText.lastIndexOf(']');
            if (firstBracket != -1 && lastBracket != -1 && lastBracket > firstBracket) {
                resultText = resultText.substring(firstBracket, lastBracket + 1);
            }

            return objectMapper.readValue(resultText, new TypeReference<List<QuestionRequestDTO>>() {});
        } catch (Exception e) {
            log.error("Failed to parse AI output into questions", e);
            throw new RuntimeException("Failed to extract questions using AI: " + e.getMessage(), e);
        }
    }
}
