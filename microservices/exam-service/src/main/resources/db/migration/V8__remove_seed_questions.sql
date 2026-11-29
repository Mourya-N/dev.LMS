-- Remove hardcoded/seed questions from the question bank
DELETE FROM questions WHERE title IN (
    'Java Output Basics',
    'Reverse a String',
    'REST API Design Principles',
    'Binary Search Time Complexity'
);
