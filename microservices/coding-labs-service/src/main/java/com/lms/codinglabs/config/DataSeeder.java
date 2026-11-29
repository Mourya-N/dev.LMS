package com.lms.codinglabs.config;

import com.lms.codinglabs.modules.problem.dto.ProblemCreateRequest;
import com.lms.codinglabs.modules.problem.dto.ProblemExampleDTO;
import com.lms.codinglabs.modules.problem.dto.ProblemDTO;
import com.lms.codinglabs.modules.problem.dto.TestCaseCreateRequest;
import com.lms.codinglabs.modules.problem.repository.ProblemRepository;
import com.lms.codinglabs.modules.problem.service.ProblemService;
import com.lms.codinglabs.modules.lab.dto.LabCreateRequest;
import com.lms.codinglabs.modules.lab.service.LabService;
import com.lms.codinglabs.shared.enums.Difficulty;
import com.lms.codinglabs.shared.enums.Language;
import com.lms.codinglabs.shared.enums.ProblemStatus;
import com.lms.codinglabs.shared.enums.ScoringRule;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Component
@Profile("dev")
@RequiredArgsConstructor
@Slf4j
public class DataSeeder implements CommandLineRunner {

    private final ProblemService problemService;
    private final ProblemRepository problemRepository;
    private final LabService labService;

    @org.springframework.beans.factory.annotation.Value("${jwt.secret}")
    private String jwtSecret;

    @Override
    public void run(String... args) {
        if (problemRepository.count() > 0) {
            log.info("DataSeeder: Database already seeded ({} problems found). Skipping.",
                    problemRepository.count());
            return;
        }

        log.info("DataSeeder: Seeding database with sample problems...");
        seedTwoSum();
        seedFizzBuzz();

        // After seeding problems, add a sample lab
        var allProblems = problemRepository.findAll();
        if (!allProblems.isEmpty()) {
            LabCreateRequest sampleLab = LabCreateRequest.builder()
                .name("Arrays & Strings Fundamentals")
                .description("Practice lab covering core array and string problems")
                .batchId("batch-001")
                .assignedBy("Prof. Sharma")
                .deadline(LocalDateTime.now().plusDays(7))
                .problemIds(allProblems.stream()
                    .map(p -> p.getId())
                    .collect(Collectors.toList()))
                .build();

            labService.createLab(sampleLab, "Prof. Sharma");
            log.info("Sample lab seeded");
        }

        log.info("DataSeeder: Seeded {} problems successfully.", problemRepository.count());
    }

    // ─── Problem 1: Two Sum ───────────────────────────────────────────────────

    private void seedTwoSum() {
        ProblemCreateRequest twoSum = ProblemCreateRequest.builder()
                .title("Two Sum")
                .description("""
                        Given an array of integers `nums` and an integer `target`, \
                        return indices of the two numbers such that they add up to `target`.
                        
                        You may assume that each input would have **exactly one solution**, \
                        and you may not use the same element twice.
                        
                        You can return the answer in any order.""")
                .difficulty(Difficulty.EASY)
                .tags(List.of("Array", "Hash Table"))
                .allowedLanguages(List.of(
                        Language.PYTHON, Language.JAVA, Language.JAVASCRIPT, Language.CPP))
                .status(ProblemStatus.PUBLISHED)
                .timeLimitMs(2000)
                .memoryLimitMb(256)
                .scoringRule(ScoringRule.FULL_PASS)
                .constraints(List.of(
                        "2 <= nums.length <= 10^4",
                        "-10^9 <= nums[i] <= 10^9",
                        "-10^9 <= target <= 10^9",
                        "Only one valid answer exists."))
                .examples(List.of(
                        ProblemExampleDTO.builder()
                                .input("nums = [2,7,11,15], target = 9")
                                .output("[0,1]")
                                .explanation("Because nums[0] + nums[1] == 9, we return [0, 1].")
                                .orderIndex(0)
                                .build(),
                        ProblemExampleDTO.builder()
                                .input("nums = [3,2,4], target = 6")
                                .output("[1,2]")
                                .explanation("nums[1] + nums[2] == 6, return [1, 2].")
                                .orderIndex(1)
                                .build()))
                .boilerplates(Map.of(
                        "PYTHON",
                        "class Solution:\n    def twoSum(self, nums: list[int], target: int) -> list[int]:\n        # Write your solution here\n        pass",
                        "JAVA",
                        "class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        // Write your solution here\n        return new int[]{};\n    }\n}",
                        "JAVASCRIPT",
                        "/**\n * @param {number[]} nums\n * @param {number} target\n * @return {number[]}\n */\nvar twoSum = function(nums, target) {\n    // Write your solution here\n};",
                        "CPP",
                        "class Solution {\npublic:\n    vector<int> twoSum(vector<int>& nums, int target) {\n        // Write your solution here\n        return {};\n    }\n};"))
                .solutions(Map.of(
                        "PYTHON",
                        "class Solution:\n    def twoSum(self, nums: list[int], target: int) -> list[int]:\n        seen = {}\n        for i, num in enumerate(nums):\n            complement = target - num\n            if complement in seen:\n                return [seen[complement], i]\n            seen[num] = i\n        return []",
                        "JAVA",
                        "class Solution {\n    public int[] twoSum(int[] nums, int target) {\n        Map<Integer, Integer> map = new HashMap<>();\n        for (int i = 0; i < nums.length; i++) {\n            int complement = target - nums[i];\n            if (map.containsKey(complement)) {\n                return new int[]{map.get(complement), i};\n            }\n            map.put(nums[i], i);\n        }\n        return new int[]{};\n    }\n}"))
                .build();

        ProblemDTO saved = problemService.createProblem(twoSum);

        // Visible test cases (max 2)
        problemService.addTestCase(saved.getId(), TestCaseCreateRequest.builder()
                .input("nums = [2,7,11,15]\ntarget = 9")
                .expectedOutput("[0,1]")
                .isVisible(true)
                .orderIndex(0)
                .build());

        problemService.addTestCase(saved.getId(), TestCaseCreateRequest.builder()
                .input("nums = [3,2,4]\ntarget = 6")
                .expectedOutput("[1,2]")
                .isVisible(true)
                .orderIndex(1)
                .build());

        // Hidden test cases
        problemService.addTestCase(saved.getId(), TestCaseCreateRequest.builder()
                .input("nums = [3,3]\ntarget = 6")
                .expectedOutput("[0,1]")
                .isVisible(false)
                .orderIndex(2)
                .build());

        problemService.addTestCase(saved.getId(), TestCaseCreateRequest.builder()
                .input("nums = [-1,-2,-3,-4,-5]\ntarget = -8")
                .expectedOutput("[2,4]")
                .isVisible(false)
                .orderIndex(3)
                .build());

        log.info("DataSeeder: Created 'Two Sum' with id={}", saved.getId());
    }

    // ─── Problem 2: FizzBuzz ──────────────────────────────────────────────────

    private void seedFizzBuzz() {
        ProblemCreateRequest fizzBuzz = ProblemCreateRequest.builder()
                .title("FizzBuzz")
                .description("""
                        Given an integer `n`, return a string array `answer` (1-indexed) where:
                        
                        - `answer[i] == "FizzBuzz"` if `i` is divisible by 3 and 5.
                        - `answer[i] == "Fizz"` if `i` is divisible by 3.
                        - `answer[i] == "Buzz"` if `i` is divisible by 5.
                        - `answer[i] == i` (as a string) if none of the above conditions are true.""")
                .difficulty(Difficulty.EASY)
                .tags(List.of("Math", "String", "Simulation"))
                .allowedLanguages(List.of(
                        Language.PYTHON, Language.JAVA, Language.JAVASCRIPT, Language.CPP))
                .status(ProblemStatus.PUBLISHED)
                .timeLimitMs(1000)
                .memoryLimitMb(128)
                .scoringRule(ScoringRule.FULL_PASS)
                .constraints(List.of(
                        "1 <= n <= 10^4"))
                .examples(List.of(
                        ProblemExampleDTO.builder()
                                .input("n = 3")
                                .output("[\"1\",\"2\",\"Fizz\"]")
                                .explanation("3 is divisible by 3, so answer[2] = \"Fizz\".")
                                .orderIndex(0)
                                .build(),
                        ProblemExampleDTO.builder()
                                .input("n = 5")
                                .output("[\"1\",\"2\",\"Fizz\",\"4\",\"Buzz\"]")
                                .explanation("5 is divisible by 5, so answer[4] = \"Buzz\".")
                                .orderIndex(1)
                                .build()))
                .boilerplates(Map.of(
                        "PYTHON",
                        "class Solution:\n    def fizzBuzz(self, n: int) -> list[str]:\n        # Write your solution here\n        pass",
                        "JAVA",
                        "class Solution {\n    public List<String> fizzBuzz(int n) {\n        // Write your solution here\n        return new ArrayList<>();\n    }\n}",
                        "JAVASCRIPT",
                        "/**\n * @param {number} n\n * @return {string[]}\n */\nvar fizzBuzz = function(n) {\n    // Write your solution here\n};",
                        "CPP",
                        "class Solution {\npublic:\n    vector<string> fizzBuzz(int n) {\n        // Write your solution here\n        return {};\n    }\n};"))
                .solutions(Map.of(
                        "PYTHON",
                        "class Solution:\n    def fizzBuzz(self, n: int) -> list[str]:\n        result = []\n        for i in range(1, n + 1):\n            if i % 15 == 0:\n                result.append(\"FizzBuzz\")\n            elif i % 3 == 0:\n                result.append(\"Fizz\")\n            elif i % 5 == 0:\n                result.append(\"Buzz\")\n            else:\n                result.append(str(i))\n        return result"))
                .build();

        ProblemDTO saved = problemService.createProblem(fizzBuzz);

        problemService.addTestCase(saved.getId(), TestCaseCreateRequest.builder()
                .input("n = 3")
                .expectedOutput("[\"1\",\"2\",\"Fizz\"]")
                .isVisible(true)
                .orderIndex(0)
                .build());

        problemService.addTestCase(saved.getId(), TestCaseCreateRequest.builder()
                .input("n = 5")
                .expectedOutput("[\"1\",\"2\",\"Fizz\",\"4\",\"Buzz\"]")
                .isVisible(true)
                .orderIndex(1)
                .build());

        problemService.addTestCase(saved.getId(), TestCaseCreateRequest.builder()
                .input("n = 15")
                .expectedOutput("[\"1\",\"2\",\"Fizz\",\"4\",\"Buzz\",\"Fizz\",\"7\",\"8\",\"Fizz\",\"Buzz\",\"11\",\"Fizz\",\"13\",\"14\",\"FizzBuzz\"]")
                .isVisible(false)
                .orderIndex(2)
                .build());

        log.info("DataSeeder: Created 'FizzBuzz' with id={}", saved.getId());
    }
}
