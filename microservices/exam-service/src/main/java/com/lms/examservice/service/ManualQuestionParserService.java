package com.lms.examservice.service;

import com.lms.examservice.dto.CodingTestCaseDTO;
import com.lms.examservice.dto.OptionDTO;
import com.lms.examservice.dto.QuestionRequestDTO;
import com.lms.examservice.enums.DifficultyLevel;
import com.lms.examservice.enums.QuestionType;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Rule-based parser that converts raw extracted text into QuestionRequestDTOs.
 *
 * Supported format (one or more questions per file):
 *
 *   Question N (TYPE):
 *   <question text>
 *   [Options:                         — MCQ only
 *     A. Option text
 *     B. Option text (Correct)
 *     ...]
 *   [Key Answer:                      — optional for all types
 *   <answer text>]
 *   [Test Cases:                      — CODING only
 *     Input: <value>
 *     Output: <value> [(Sample)]
 *     ...]
 *   [Difficulty: EASY|MEDIUM|HARD]    — optional, defaults to MEDIUM
 *   [Topic: <topic>]                  — optional
 *   [Marks: N]                        — optional, defaults to 2
 *
 * Questions are separated by a blank line followed by the next "Question N" header.
 */
@Service
@Slf4j
public class ManualQuestionParserService {

    // Matches: "Question 1 (MCQ):" or "Question 2 (Long Answer):" etc.
    private static final Pattern QUESTION_HEADER =
            Pattern.compile("(?i)^\\s*question\\s+\\d+\\s*\\(([^)]+)\\)\\s*:?\\s*$");

    // Matches: "A. Some text" or "A) Some text"
    private static final Pattern OPTION_LINE =
            Pattern.compile("(?i)^\\s*([A-Ea-e])[.)\\s]+(.+)$");

    // Matches: "Input: hello" or "Output: world (Sample)"
    private static final Pattern INPUT_LINE  = Pattern.compile("(?i)^\\s*input\\s*:\\s*(.+)$");
    private static final Pattern OUTPUT_LINE = Pattern.compile("(?i)^\\s*output\\s*:\\s*(.+?)\\s*(\\(sample\\))?\\s*$");

    // Matches inline metadata fields
    private static final Pattern DIFFICULTY_LINE =
            Pattern.compile("(?i)^\\s*difficulty\\s*:\\s*(EASY|MEDIUM|HARD)\\s*$");
    private static final Pattern TOPIC_LINE =
            Pattern.compile("(?i)^\\s*topic\\s*:\\s*(.+)$");
    private static final Pattern MARKS_LINE =
            Pattern.compile("(?i)^\\s*marks\\s*:\\s*(\\d+)\\s*$");

    public List<QuestionRequestDTO> parse(String rawText) {
        List<QuestionRequestDTO> results = new ArrayList<>();
        if (rawText == null || rawText.isBlank()) {
            return results;
        }

        // Split into individual question blocks on every line that matches the header
        List<String[]> blocks = splitIntoBlocks(rawText.lines().toList());

        for (String[] block : blocks) {
            try {
                QuestionRequestDTO dto = parseBlock(block);
                if (dto != null) {
                    results.add(dto);
                }
            } catch (Exception e) {
                log.warn("Skipping a question block due to parse error: {}", e.getMessage());
            }
        }

        log.info("Parsed {} question(s) from raw text ({} chars)", results.size(), rawText.length());
        return results;
    }

    // ── Splitting ──────────────────────────────────────────────────────────────

    private List<String[]> splitIntoBlocks(List<String> lines) {
        List<String[]> blocks = new ArrayList<>();
        List<String> current = new ArrayList<>();

        for (String line : lines) {
            if (QUESTION_HEADER.matcher(line).matches() && !current.isEmpty()) {
                blocks.add(current.toArray(new String[0]));
                current = new ArrayList<>();
            }
            current.add(line);
        }
        if (!current.isEmpty()) {
            blocks.add(current.toArray(new String[0]));
        }
        return blocks;
    }

    // ── Block Parser ───────────────────────────────────────────────────────────

    private QuestionRequestDTO parseBlock(String[] lines) {
        if (lines.length == 0) return null;

        // First line must be the header
        Matcher headerMatcher = QUESTION_HEADER.matcher(lines[0]);
        if (!headerMatcher.matches()) {
            log.debug("Block does not start with a question header, skipping.");
            return null;
        }

        QuestionType type = resolveType(headerMatcher.group(1).trim());

        QuestionRequestDTO dto = new QuestionRequestDTO();
        dto.setType(type);
        dto.setDifficulty(DifficultyLevel.MEDIUM); // default
        dto.setMarks(2);                            // default

        // State machine sections
        enum Section { TITLE, OPTIONS, KEY_ANSWER, TEST_CASES, NONE }
        Section section = Section.TITLE;
        StringBuilder titleBuf    = new StringBuilder();
        StringBuilder keyAnswerBuf = new StringBuilder();
        List<OptionDTO> options = new ArrayList<>();
        List<CodingTestCaseDTO> testCases = new ArrayList<>();
        // running test-case pair
        String pendingInput = null;

        for (int i = 1; i < lines.length; i++) {
            String raw  = lines[i];
            String line = raw.trim();

            // ── Section headers ──
            if (line.equalsIgnoreCase("Options:")) {
                section = Section.OPTIONS;
                continue;
            }
            if (line.equalsIgnoreCase("Key Answer:")) {
                section = Section.KEY_ANSWER;
                continue;
            }
            if (line.equalsIgnoreCase("Test Cases:")) {
                section = Section.TEST_CASES;
                continue;
            }

            // ── Metadata lines (can appear anywhere) ──
            Matcher diffM = DIFFICULTY_LINE.matcher(line);
            if (diffM.matches()) {
                dto.setDifficulty(DifficultyLevel.valueOf(diffM.group(1).toUpperCase()));
                continue;
            }
            Matcher topicM = TOPIC_LINE.matcher(line);
            if (topicM.matches()) {
                dto.setTopic(topicM.group(1).trim());
                continue;
            }
            Matcher marksM = MARKS_LINE.matcher(line);
            if (marksM.matches()) {
                dto.setMarks(Integer.parseInt(marksM.group(1)));
                continue;
            }

            // ── Section content ──
            switch (section) {
                case TITLE -> {
                    if (!line.isEmpty()) {
                        if (!titleBuf.isEmpty()) titleBuf.append(" ");
                        titleBuf.append(line);
                    }
                }
                case OPTIONS -> {
                    Matcher optM = OPTION_LINE.matcher(raw);
                    if (optM.matches()) {
                        String text    = optM.group(2).trim();
                        boolean correct = text.toLowerCase().contains("(correct)");
                        if (correct) {
                            text = text.replaceAll("(?i)\\s*\\(correct\\)\\s*", "").trim();
                        }
                        OptionDTO opt = new OptionDTO();
                        opt.setOptionText(text);
                        opt.setCorrect(correct);
                        options.add(opt);
                    }
                }
                case KEY_ANSWER -> {
                    if (!keyAnswerBuf.isEmpty()) keyAnswerBuf.append("\n");
                    keyAnswerBuf.append(raw);
                }
                case TEST_CASES -> {
                    Matcher inM = INPUT_LINE.matcher(line);
                    Matcher outM = OUTPUT_LINE.matcher(line);
                    if (inM.matches()) {
                        pendingInput = inM.group(1).trim();
                    } else if (outM.matches() && pendingInput != null) {
                        CodingTestCaseDTO tc = new CodingTestCaseDTO();
                        tc.setInput(pendingInput);
                        tc.setExpectedOutput(outM.group(1).trim());
                        tc.setSample(outM.group(2) != null); // "(Sample)" captured
                        testCases.add(tc);
                        pendingInput = null;
                    }
                }
                case NONE -> { /* ignore */ }
            }
        }

        // ── Assemble ──
        String title = titleBuf.toString().trim();
        if (title.isEmpty()) {
            log.warn("Question block has empty title, skipping.");
            return null;
        }
        dto.setTitle(title.length() > 255 ? title.substring(0, 255) : title);
        dto.setDescription(title); // description mirrors title if not explicit

        if (!keyAnswerBuf.isEmpty()) {
            dto.setKeyAnswer(keyAnswerBuf.toString().trim());
        }

        if (type == QuestionType.MCQ && !options.isEmpty()) {
            dto.setOptions(options);
        }
        if (type == QuestionType.CODING && !testCases.isEmpty()) {
            dto.setCodingTestCases(testCases);
        }

        // Auto-generate tags from type
        dto.setTags(List.of(type.name().toLowerCase()));

        return dto;
    }

    // ── Helpers ────────────────────────────────────────────────────────────────

    private QuestionType resolveType(String raw) {
        String upper = raw.toUpperCase().replace(" ", "_").replace("-", "_");
        // Handle aliases
        return switch (upper) {
            case "MCQ", "MULTIPLE_CHOICE", "MULTIPLE_CHOICE_QUESTION" -> QuestionType.MCQ;
            case "CODING", "CODE", "PROGRAMMING"                      -> QuestionType.CODING;
            case "LONG_ANSWER", "LONG"                                -> QuestionType.LONG_ANSWER;
            case "SUBJECTIVE", "SHORT_ANSWER", "SHORT"                -> QuestionType.SUBJECTIVE;
            default -> {
                log.warn("Unknown question type '{}', defaulting to SUBJECTIVE", raw);
                yield QuestionType.SUBJECTIVE;
            }
        };
    }
}
