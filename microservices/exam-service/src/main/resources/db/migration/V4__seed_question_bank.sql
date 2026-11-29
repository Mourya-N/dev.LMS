-- Seed data for question bank
INSERT INTO questions (title, description, type, difficulty, topic, key_answer, created_by) VALUES
    ('Java Output Basics', 'What will be printed by the provided Java code snippet that uses integer division?', 'MCQ', 'EASY', 'Java', '3', 'system'),
    ('Reverse a String', 'Write a function that returns the reverse of a given string.', 'CODING', 'EASY', 'Data Structures', 'Use a loop or built-in reverse approach to reverse characters.', 'system'),
    ('REST API Design Principles', 'Explain core principles to design scalable and maintainable REST APIs.', 'LONG_ANSWER', 'MEDIUM', 'System Design', 'Discuss resource-oriented URIs, correct HTTP verbs, status codes, versioning, idempotency, pagination, caching, validation, and security.', 'system'),
    ('Binary Search Time Complexity', 'What is the time complexity of binary search on a sorted array?', 'MCQ', 'EASY', 'Algorithms', 'O(log n)', 'system');

INSERT INTO question_options (question_id, option_text, is_correct) VALUES
    ((SELECT id FROM questions WHERE title = 'Java Output Basics' ORDER BY id DESC LIMIT 1), '2', FALSE),
    ((SELECT id FROM questions WHERE title = 'Java Output Basics' ORDER BY id DESC LIMIT 1), '2.5', FALSE),
    ((SELECT id FROM questions WHERE title = 'Java Output Basics' ORDER BY id DESC LIMIT 1), '3', TRUE),
    ((SELECT id FROM questions WHERE title = 'Java Output Basics' ORDER BY id DESC LIMIT 1), '4', FALSE),
    ((SELECT id FROM questions WHERE title = 'Binary Search Time Complexity' ORDER BY id DESC LIMIT 1), 'O(n)', FALSE),
    ((SELECT id FROM questions WHERE title = 'Binary Search Time Complexity' ORDER BY id DESC LIMIT 1), 'O(log n)', TRUE),
    ((SELECT id FROM questions WHERE title = 'Binary Search Time Complexity' ORDER BY id DESC LIMIT 1), 'O(n log n)', FALSE),
    ((SELECT id FROM questions WHERE title = 'Binary Search Time Complexity' ORDER BY id DESC LIMIT 1), 'O(1)', FALSE);

INSERT INTO coding_test_cases (question_id, input, expected_output, is_sample) VALUES
    ((SELECT id FROM questions WHERE title = 'Reverse a String' ORDER BY id DESC LIMIT 1), 'hello', 'olleh', TRUE),
    ((SELECT id FROM questions WHERE title = 'Reverse a String' ORDER BY id DESC LIMIT 1), 'OpenAI', 'IAnepO', TRUE),
    ((SELECT id FROM questions WHERE title = 'Reverse a String' ORDER BY id DESC LIMIT 1), 'abcd', 'dcba', FALSE),
    ((SELECT id FROM questions WHERE title = 'Reverse a String' ORDER BY id DESC LIMIT 1), 'racecar', 'racecar', FALSE);

INSERT INTO question_tags (question_id, tag) VALUES
    ((SELECT id FROM questions WHERE title = 'Java Output Basics' ORDER BY id DESC LIMIT 1), 'java'),
    ((SELECT id FROM questions WHERE title = 'Java Output Basics' ORDER BY id DESC LIMIT 1), 'basics'),
    ((SELECT id FROM questions WHERE title = 'Java Output Basics' ORDER BY id DESC LIMIT 1), 'mcq'),
    ((SELECT id FROM questions WHERE title = 'Reverse a String' ORDER BY id DESC LIMIT 1), 'strings'),
    ((SELECT id FROM questions WHERE title = 'Reverse a String' ORDER BY id DESC LIMIT 1), 'coding'),
    ((SELECT id FROM questions WHERE title = 'Reverse a String' ORDER BY id DESC LIMIT 1), 'easy'),
    ((SELECT id FROM questions WHERE title = 'REST API Design Principles' ORDER BY id DESC LIMIT 1), 'rest'),
    ((SELECT id FROM questions WHERE title = 'REST API Design Principles' ORDER BY id DESC LIMIT 1), 'api-design'),
    ((SELECT id FROM questions WHERE title = 'REST API Design Principles' ORDER BY id DESC LIMIT 1), 'theory'),
    ((SELECT id FROM questions WHERE title = 'Binary Search Time Complexity' ORDER BY id DESC LIMIT 1), 'algorithms'),
    ((SELECT id FROM questions WHERE title = 'Binary Search Time Complexity' ORDER BY id DESC LIMIT 1), 'binary-search'),
    ((SELECT id FROM questions WHERE title = 'Binary Search Time Complexity' ORDER BY id DESC LIMIT 1), 'complexity');