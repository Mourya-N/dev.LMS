package com.lms.interviewservice.controller;

import com.lms.interviewservice.entity.InterviewQuestion;
import com.lms.interviewservice.entity.InterviewSession;
import com.lms.interviewservice.repository.InterviewQuestionRepository;
import com.lms.interviewservice.repository.InterviewSessionRepository;
import com.lms.interviewservice.service.GeminiService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;

import com.lms.interviewservice.client.CodingLabClient;
import com.lms.interviewservice.dto.*;
import java.util.ArrayList;

@RestController
@RequestMapping("/api/interview")
@RequiredArgsConstructor
@Slf4j
public class InterviewController {

    private final GeminiService geminiService;
    private final InterviewSessionRepository sessionRepository;
    private final InterviewQuestionRepository questionRepository;
    private final CodingLabClient codingLabClient;

    @Value("classpath:interview_questions.json")
    private Resource questionsResource;

    private final ObjectMapper objectMapper = new ObjectMapper();
    private Map<String, Map<String, List<String>>> loadedQuestions = new HashMap<>();

    @PostConstruct
    public void loadQuestionsFromFile() {
        try {
            if (questionsResource != null && questionsResource.exists()) {
                loadedQuestions = objectMapper.readValue(
                    questionsResource.getInputStream(),
                    new TypeReference<Map<String, Map<String, List<String>>>>() {}
                );
                log.info("Successfully loaded interview questions from JSON file. Topics found: {}", loadedQuestions.keySet());
            } else {
                log.warn("interview_questions.json not found on classpath, using default static questions map.");
            }
        } catch (Exception e) {
            log.error("Failed to parse interview_questions.json, using default static questions map.", e);
        }
    }

    private List<String> getIntroQuestionsForTopic(String topic) {
        if (loadedQuestions != null && loadedQuestions.containsKey(topic)) {
            Map<String, List<String>> topicData = loadedQuestions.get(topic);
            if (topicData != null && topicData.containsKey("intro")) {
                return topicData.get("intro");
            }
        }
        List<String> intros = INTRO_QUESTIONS.get(topic);
        return intros != null ? intros : INTRO_QUESTIONS.get("Java");
    }

    private List<String> getTechnicalQuestionsForTopic(String topic) {
        if (loadedQuestions != null && loadedQuestions.containsKey(topic)) {
            Map<String, List<String>> topicData = loadedQuestions.get(topic);
            if (topicData != null && topicData.containsKey("technical")) {
                return topicData.get("technical");
            }
        }
        List<String> tech = TECHNICAL_QUESTIONS.get(topic);
        return tech != null ? tech : TECHNICAL_QUESTIONS.get("Java");
    }

    private static final Map<String, List<String>> INTRO_QUESTIONS = Map.of(
        "Java", List.of(
            "Welcome to your mock interview. To start, could you please introduce yourself and explain a basic concept in Java that you feel comfortable with?",
            "Hello, welcome to the interview. Let's begin with a quick introduction. Can you describe yourself and explain the difference between JDK, JRE, and JVM?",
            "Welcome to your Java mock interview. Please introduce yourself and explain why Java is considered platform-independent."
        ),
        "React", List.of(
            "Welcome to your mock interview. To start, could you please introduce yourself and explain what React is and why you prefer using it?",
            "Hello, let's start the interview. Can you introduce yourself and explain the concept of Virtual DOM in React?",
            "Welcome to the React interview. Please introduce yourself and explain the difference between state and props."
        ),
        "DSA", List.of(
            "Welcome to your mock interview. To start, could you please introduce yourself and explain what Big O notation is and why it's important?",
            "Hello, welcome to the DSA round. Can you introduce yourself and explain the difference between an Array and a Linked List?",
            "Welcome! Let's start with an introduction. Can you introduce yourself and explain what recursion is and its pros/cons?"
        )
    );

    private static final Map<String, List<String>> TECHNICAL_QUESTIONS = Map.of(
        "Java", List.of(
            "Can you explain the difference between == and the .equals() method in Java?",
            "What is the difference between an Interface and an Abstract Class, and when would you use each?",
            "Can you explain Java Memory Management, specifically the difference between Stack and Heap memory?",
            "What are the OOP principles, and how does Java support polymorphism?",
            "What is a deadlock in multithreading, and how can you prevent it in Java?",
            "Can you explain the Java Collection Framework? What is the difference between List, Set, and Map?",
            "What is the difference between Exception and Error in Java? How do checked exceptions differ from unchecked exceptions?",
            "What is the purpose of the volatile keyword in Java multithreading?",
            "How does the Garbage Collector work in Java? Can you name some garbage collection algorithms?",
            "Can you explain the concept of functional interfaces and lambda expressions introduced in Java 8?",
            "What is the difference between HashMap, LinkedHashMap, and TreeMap?",
            "What are stream APIs in Java, and how do intermediate operations differ from terminal operations?",
            "Can you explain the concept of Dependency Injection in Spring Boot?",
            "What is the difference between @Component, @Service, and @Repository annotations in Spring Boot?"
        ),
        "React", List.of(
            "Can you explain the React component lifecycle? How does it map to hooks like useEffect?",
            "What are React Hooks, and what are the rules of using them?",
            "What is the difference between useMemo and useCallback? When would you use each?",
            "How does React handle state management? Can you compare Context API with Redux?",
            "What is reconciliation in React, and why are 'keys' important when rendering lists?",
            "What is the difference between controlled and uncontrolled components in React?",
            "Can you explain React Router and how lazy loading works in a React application?",
            "What are Higher-Order Components (HOC) and custom hooks in React?",
            "How do you optimize a React application that is experiencing performance bottlenecks?",
            "What is the purpose of useRef and how does it differ from state?",
            "Can you explain the difference between Server-Side Rendering (SSR) and Client-Side Rendering (CSR) in React frameworks like Next.js?",
            "How does error handling work in React? What are Error Boundaries?",
            "What is the difference between useEffect and useLayoutEffect?"
        ),
        "DSA", List.of(
            "Can you explain the difference between Breadth-First Search (BFS) and Depth-First Search (DFS) in trees/graphs?",
            "How does a Hash Table resolve collisions, and what is its average-case time complexity for operations?",
            "What is the difference between a Binary Tree and a Binary Search Tree (BST)?",
            "Can you explain the concept of Dynamic Programming and how it differs from a greedy approach?",
            "What is the difference between Quick Sort and Merge Sort? Discuss their time and space complexities.",
            "How do you detect a cycle in a Linked List? What is the space complexity of your approach?",
            "What is a Stack, and what is a Queue? Can you explain how to implement a queue using stacks?",
            "What is a Heap (priority queue), and what is the difference between a min-heap and a max-heap?",
            "Can you explain the concept of the sliding window technique and when it is useful?",
            "What is Dijkstra's algorithm, and what is its time complexity?",
            "Can you explain the difference between stable and unstable sorting algorithms?",
            "What is the two-pointer technique? Give an example of a problem where it can be used?",
            "What is a Trie data structure, and in what scenarios is it most efficient?"
        )
    );

    @PostMapping("/start")
    public ResponseEntity<?> startInterview(@RequestBody Map<String, String> body) {
        String topic = body.get("topic");
        if (topic == null || topic.trim().isEmpty()) {
            topic = "Java";
        }

        log.info("Starting new mock interview session for topic: {}", topic);

        InterviewSession session = new InterviewSession();
        session.setTopic(topic);
        session.setStatus("STARTED");
        session = sessionRepository.save(session);

        // Generate the first question dynamically via Gemini
        List<String> intros = getIntroQuestionsForTopic(topic);
        String prompt = """
                You are an expert, professional technical interviewer for a candidate applying for a Software Engineer role specializing in %s.
                Here are some sample introductory questions for inspiration:
                %s

                Generate a welcoming introductory statement and a single starting interview question.
                The starting question MUST:
                1. Ask the candidate to briefly introduce themselves.
                2. Ask a foundational conceptual question related to %s. It should be a creative variation or completely different from the samples above, but still at a similar foundational level.
                
                Format the response as a single, natural, welcoming paragraph. Do not add any greeting signatures, interview signoffs, or markdown formatting.
                """.formatted(topic, String.join("\n- ", intros), topic);

        String firstQuestion = callGemini(prompt);
        if (firstQuestion == null || firstQuestion.trim().isEmpty()) {
            int randomIndex = (int) (Math.random() * intros.size());
            firstQuestion = intros.get(randomIndex);
        }

        InterviewQuestion questionEntity = new InterviewQuestion();
        questionEntity.setSession(session);
        questionEntity.setQuestion(firstQuestion);
        questionEntity.setQuestionIndex(0);
        questionRepository.save(questionEntity);

        Map<String, Object> response = new HashMap<>();
        response.put("sessionId", session.getId());
        response.put("question", firstQuestion);

        return ResponseEntity.ok(response);
    }

    @PostMapping("/answer")
    public ResponseEntity<?> sendAnswer(@RequestBody Map<String, Object> body) {
        Long sessionId = Long.valueOf(body.get("sessionId").toString());
        String topic = (String) body.get("topic");
        String currentQuestionText = (String) body.get("question");
        String answer = (String) body.get("answer");

        log.info("Processing answer for session ID: {}", sessionId);

        Optional<InterviewSession> sessionOpt = sessionRepository.findById(sessionId);
        if (sessionOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Session not found"));
        }
        InterviewSession session = sessionOpt.get();

        // Get all questions ordered to compile the dialogue history
        List<InterviewQuestion> history = questionRepository.findBySessionIdOrderByQuestionIndexAsc(sessionId);
        
        // Find the current question in the list
        InterviewQuestion currentQuestion = null;
        for (InterviewQuestion q : history) {
            if (q.getQuestion().trim().equals(currentQuestionText.trim()) || q.getQuestionIndex() == history.size() - 1) {
                currentQuestion = q;
            }
        }
        if (currentQuestion == null && !history.isEmpty()) {
            currentQuestion = history.get(history.size() - 1);
        }
        if (currentQuestion == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "Current question not found"));
        }

        // Build dialogue history representation
        StringBuilder dialogueHistory = new StringBuilder();
        for (InterviewQuestion q : history) {
            if (q.getQuestionIndex() < currentQuestion.getQuestionIndex()) {
                dialogueHistory.append("Q: ").append(q.getQuestion()).append("\n");
                dialogueHistory.append("A: ").append(q.getAnswer() != null ? q.getAnswer() : "").append("\n");
                dialogueHistory.append("Feedback: ").append(q.getFeedback() != null ? q.getFeedback() : "").append("\n\n");
            }
        }

        // Construct dynamic feedback and next question prompt
        List<String> pool = getTechnicalQuestionsForTopic(topic);
        String prompt = """
                You are an expert technical interviewer conducting a mock interview on the topic: %s.
                
                Here is the dialogue history of the interview so far:
                %s
                
                Current Question: %s
                Candidate's Answer: %s
                
                Your task:
                1. Evaluate the candidate's answer to the Current Question. Provide a clear, polite, and constructive critique/feedback (2-3 sentences max).
                2. Score the answer from 0 to 10 based on technical correctness, completeness, and clarity.
                3. The interview must consist of exactly 8 questions. If the candidate has now answered 8 questions (meaning the dialogue history including this current question has exactly 8 questions), output COMPLETED for the next question.
                   Note: The current question index is %d (0-indexed). If index is 7, the candidate is answering the 8th question, so the next question MUST be "COMPLETED".
                4. Otherwise, formulate a natural, conversational next question.
                   Here is the reference pool of technical questions for this topic:
                   %s
                   
                   To make the interview highly realistic, dynamic, and unique:
                   - Do NOT ask the same question twice or repeat any concepts already discussed in the dialogue history.
                   - If the candidate's answer was weak or incomplete, ask an interactive, conversational follow-up to test their understanding.
                   - If they answered well, pick a completely different concept (either from the reference pool above, or a related standard technical topic for %s) and formulate a new, custom scenario-based or conceptual question.
                   - Make the transitions feel organic and natural, like a live human-to-human interview.
                   
                Output EXACTLY in the following format using these XML tags (do not output any other text or markdown):
                <feedback>your critique</feedback>
                <score>integer from 0 to 10</score>
                <next_question>the next question or "COMPLETED"</next_question>
                """.formatted(topic, dialogueHistory.toString(), currentQuestionText, answer, currentQuestion.getQuestionIndex(), String.join("\n- ", pool), topic);

        String aiResponse = callGemini(prompt);

        String feedback = extractTag(aiResponse, "feedback");
        String scoreStr = extractTag(aiResponse, "score");
        String nextQuestion = extractTag(aiResponse, "next_question");

        // Fallbacks if AI output is malformed
        if (feedback.isEmpty()) feedback = "Good effort. Try to support your explanation with architecture or examples.";
        int score = 7;
        if (!scoreStr.isEmpty()) {
            try {
                score = Integer.parseInt(scoreStr);
            } catch (NumberFormatException e) {
                log.warn("Failed to parse score: {}", scoreStr);
            }
        }
        if (nextQuestion.isEmpty()) {
            if (currentQuestion.getQuestionIndex() >= 7) {
                nextQuestion = "COMPLETED";
            } else {
                // Get already asked questions in this session to avoid duplicates
                List<InterviewQuestion> historyList = questionRepository.findBySessionIdOrderByQuestionIndexAsc(sessionId);
                java.util.Set<String> asked = new java.util.HashSet<>();
                for (InterviewQuestion q : historyList) {
                    asked.add(q.getQuestion().trim());
                }

                // Find questions from the pool that haven't been asked yet
                List<String> available = new java.util.ArrayList<>();
                for (String q : pool) {
                    if (!asked.contains(q.trim())) {
                        available.add(q);
                    }
                }

                if (!available.isEmpty()) {
                    int randomIndex = (int) (Math.random() * available.size());
                    nextQuestion = available.get(randomIndex);
                } else {
                    nextQuestion = "Can you explain another core concept in this domain?";
                }
            }
        }

        // Save current question details
        currentQuestion.setAnswer(answer);
        currentQuestion.setFeedback(feedback);
        currentQuestion.setScore(score);
        questionRepository.save(currentQuestion);

        // If not completed, save next question placeholder
        if (!"COMPLETED".equalsIgnoreCase(nextQuestion) && currentQuestion.getQuestionIndex() < 7) {
            InterviewQuestion nextQuestionEntity = new InterviewQuestion();
            nextQuestionEntity.setSession(session);
            nextQuestionEntity.setQuestion(nextQuestion);
            nextQuestionEntity.setQuestionIndex(currentQuestion.getQuestionIndex() + 1);
            questionRepository.save(nextQuestionEntity);
        } else {
            nextQuestion = "COMPLETED";
            session.setStatus("COMPLETED");
            sessionRepository.save(session);
        }

        Map<String, String> response = new HashMap<>();
        response.put("feedback", feedback);
        response.put("score", String.valueOf(score));
        response.put("nextQuestion", nextQuestion);

        return ResponseEntity.ok(response);
    }

    @PostMapping("/run-code")
    public ResponseEntity<InterviewCodeRunResponse> runCode(@RequestBody InterviewCodeRunRequest request) {
        log.info("Interactive code run for mock interview. Language: {}", request.getLanguage());

        // Map language string to coding-labs-service Language enum name
        String languageName = "PYTHON";
        if (request.getLanguage() != null) {
            languageName = switch (request.getLanguage().toLowerCase().trim()) {
                case "java" -> "JAVA";
                case "cpp", "c++" -> "CPP";
                case "c" -> "C";
                case "javascript", "js", "node" -> "JAVASCRIPT";
                case "typescript", "ts" -> "TYPESCRIPT";
                case "go", "golang" -> "GO";
                case "rust", "rs" -> "RUST";
                case "sql" -> "SQL";
                case "python", "python3", "py" -> "PYTHON";
                default -> "PYTHON";
            };
        }

        List<InterviewCodeRunResponse.TestCaseResult> results = new ArrayList<>();
        boolean allPassed = true;

        if (request.getTestCases() != null) {
            for (InterviewCodeRunRequest.TestCaseInput tc : request.getTestCases()) {
                PracticeRunRequest prReq = PracticeRunRequest.builder()
                        .code(request.getCode())
                        .language(languageName)
                        .stdin(tc.getInput())
                        .build();

                RunResultDTO runResult = null;
                String errorMsg = null;

                try {
                    runResult = codingLabClient.practiceRun(prReq);
                } catch (Exception ex) {
                    log.error("Failed to run code in mock interview via Feign: {}", ex.getMessage());
                    errorMsg = "Code runner service exception: " + ex.getMessage();
                }

                boolean passed = false;
                String actual = "";
                String status = "error";

                if (runResult != null) {
                    actual = runResult.getOutput() != null ? runResult.getOutput() : "";
                    errorMsg = runResult.getError();

                    if (errorMsg == null || errorMsg.trim().isEmpty()) {
                        passed = normalizeOutput(actual).equals(normalizeOutput(tc.getExpected()));
                        status = passed ? "passed" : "failed";
                    } else {
                        status = "error";
                    }
                } else if (errorMsg == null) {
                    errorMsg = "Empty response from compilation service";
                }

                if (!passed) {
                    allPassed = false;
                }

                results.add(InterviewCodeRunResponse.TestCaseResult.builder()
                        .id(tc.getId())
                        .input(tc.getInput())
                        .expected(tc.getExpected())
                        .actual(actual)
                        .error(errorMsg)
                        .passed(passed)
                        .status(status)
                        .runtimeMs(runResult != null ? runResult.getRuntimeMs() : null)
                        .build());
            }
        }

        return ResponseEntity.ok(InterviewCodeRunResponse.builder()
                .allPassed(allPassed)
                .results(results)
                .build());
    }

    private String normalizeOutput(String s) {
        if (s == null) return "";
        return s.trim()
                .replace("\r\n", "\n")
                .replace("\r", "\n")
                .replaceAll("\\s+$", "");
    }

    @PostMapping("/submit-coding")
    public ResponseEntity<?> submitCodingRound(@RequestBody Map<String, Object> body) {
        Long sessionId = Long.valueOf(body.get("sessionId").toString());
        String code = (String) body.get("code");
        String language = (String) body.get("language");

        log.info("Submitting coding round for session ID: {}", sessionId);

        Optional<InterviewSession> sessionOpt = sessionRepository.findById(sessionId);
        if (sessionOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Session not found"));
        }
        InterviewSession session = sessionOpt.get();
        session.setCodingSolution(code);
        session.setCodingLanguage(language);
        sessionRepository.save(session);

        return ResponseEntity.ok(Map.of("status", "success", "message", "Coding round solution submitted successfully"));
    }

    @PostMapping("/session/{sessionId}/evaluate")
    public ResponseEntity<?> evaluateSession(@PathVariable Long sessionId) {
        log.info("Evaluating interview session ID: {}", sessionId);

        Optional<InterviewSession> sessionOpt = sessionRepository.findById(sessionId);
        if (sessionOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Session not found"));
        }
        InterviewSession session = sessionOpt.get();

        List<InterviewQuestion> questions = questionRepository.findBySessionIdOrderByQuestionIndexAsc(sessionId);
        
        StringBuilder transcript = new StringBuilder();
        for (InterviewQuestion q : questions) {
            transcript.append("Q: ").append(q.getQuestion()).append("\n");
            transcript.append("A: ").append(q.getAnswer() != null ? q.getAnswer() : "").append("\n");
            transcript.append("Score: ").append(q.getScore() != null ? q.getScore() : 0).append("/10\n");
            transcript.append("Feedback: ").append(q.getFeedback() != null ? q.getFeedback() : "").append("\n\n");
        }

        String prompt = """
                You are a principal technical recruiter. Generate a comprehensive performance evaluation report for a candidate who just completed a technical interview.

                Topic: %s

                Interview Transcript:
                %s

                Coding Round:
                Language: %s
                Solution: %s

                Your task is to generate a JSON report containing exactly the following keys:
                1. "recommendation": A short hiring verdict (e.g., "Strong Hire", "Hire", "No Hire").
                2. "overallScore": An integer percentage (0 to 100) representing their overall performance.
                3. "technicalScore": An integer percentage (0 to 100) for their technical knowledge.
                4. "codingScore": An integer percentage (0 to 100) for their coding solution.
                5. "communicationScore": An integer percentage (0 to 100) for their communication.
                6. "summary": A 3-4 sentence executive summary of their performance, highlighting their key areas of expertise and overall readiness.
                7. "strengths": A JSON array of 3-4 key strengths identified.
                8. "weaknesses": A JSON array of 2-3 areas of improvement.

                Output ONLY the raw valid JSON object matching this structure. Do not wrap it in markdown code blocks like ```json or any other text.
                """.formatted(session.getTopic(), transcript.toString(), session.getCodingLanguage(), session.getCodingSolution());

        String jsonReport = callGemini(prompt);
        
        // Clean JSON formatting if AI wrapped it in markdown code block
        if (jsonReport.contains("```json")) {
            jsonReport = jsonReport.substring(jsonReport.indexOf("```json") + 7);
            if (jsonReport.contains("```")) {
                jsonReport = jsonReport.substring(0, jsonReport.lastIndexOf("```"));
            }
        } else if (jsonReport.contains("```")) {
            jsonReport = jsonReport.substring(jsonReport.indexOf("```") + 3);
            if (jsonReport.contains("```")) {
                jsonReport = jsonReport.substring(0, jsonReport.lastIndexOf("```"));
            }
        }
        jsonReport = jsonReport.trim();

        session.setEvaluationReport(jsonReport);
        session.setStatus("EVALUATED");
        sessionRepository.save(session);

        return ResponseEntity.ok(Map.of("status", "success", "evaluationReport", jsonReport));
    }

    @GetMapping("/session/{sessionId}")
    public ResponseEntity<?> getSessionDetails(@PathVariable Long sessionId) {
        log.info("Fetching details for session ID: {}", sessionId);

        Optional<InterviewSession> sessionOpt = sessionRepository.findById(sessionId);
        if (sessionOpt.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "Session not found"));
        }
        InterviewSession session = sessionOpt.get();

        Map<String, Object> response = new HashMap<>();
        response.put("id", session.getId());
        response.put("topic", session.getTopic());
        response.put("status", session.getStatus());
        response.put("evaluationReport", session.getEvaluationReport());

        return ResponseEntity.ok(response);
    }

    private String callGemini(String prompt) {
        try {
            return geminiService.generateContent(prompt);
        } catch (Exception e) {
            log.error("Error calling Gemini: ", e);
            return "";
        }
    }

    private String extractTag(String text, String tag) {
        String startTag = "<" + tag + ">";
        String endTag = "</" + tag + ">";
        int startIdx = text.indexOf(startTag);
        int endIdx = text.indexOf(endTag);
        if (startIdx != -1 && endIdx != -1 && endIdx > startIdx) {
            return text.substring(startIdx + startTag.length(), endIdx).trim();
        }
        return "";
    }
}
