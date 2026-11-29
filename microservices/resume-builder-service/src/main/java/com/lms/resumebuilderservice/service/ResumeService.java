package com.lms.resumebuilderservice.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.lms.resumebuilderservice.dto.ResumeDTO;
import com.lms.resumebuilderservice.dto.ResumeScoreDTO;
import com.lms.resumebuilderservice.model.Resume;
import com.lms.resumebuilderservice.repository.ResumeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ResumeService {

    private final ResumeRepository resumeRepository;
    private final ObjectMapper objectMapper;

    // =====================================================
    // Job Role Keyword Dictionaries
    // =====================================================
    private static final Map<String, List<String>> ROLE_KEYWORDS = new HashMap<>();

    static {
        ROLE_KEYWORDS.put("Software Engineer", Arrays.asList(
                "java", "python", "c++", "javascript", "typescript", "data structures", "algorithms",
                "object-oriented", "oop", "design patterns", "rest api", "restful", "microservices",
                "sql", "database", "git", "version control", "agile", "scrum", "unit testing",
                "debugging", "code review", "ci/cd", "docker", "kubernetes", "cloud", "aws",
                "system design", "scalability", "performance", "spring", "spring boot",
                "problem solving", "software development", "sdlc", "test driven"
        ));

        ROLE_KEYWORDS.put("Frontend Developer", Arrays.asList(
                "html", "css", "javascript", "typescript", "react", "angular", "vue",
                "responsive design", "sass", "scss", "tailwind", "bootstrap", "webpack",
                "vite", "dom", "browser", "cross-browser", "accessibility", "a11y",
                "ui/ux", "user interface", "single page application", "spa", "redux",
                "state management", "component", "npm", "yarn", "figma", "performance",
                "seo", "progressive web app", "pwa", "api integration", "rest api"
        ));

        ROLE_KEYWORDS.put("Backend Developer", Arrays.asList(
                "java", "python", "node.js", "express", "spring boot", "django", "flask",
                "rest api", "restful", "graphql", "microservices", "sql", "mysql", "postgresql",
                "mongodb", "redis", "database design", "orm", "hibernate", "authentication",
                "authorization", "jwt", "oauth", "docker", "kubernetes", "aws", "ci/cd",
                "message queue", "rabbitmq", "kafka", "caching", "scaling", "load balancing",
                "security", "api gateway", "logging", "monitoring"
        ));

        ROLE_KEYWORDS.put("Full Stack Developer", Arrays.asList(
                "html", "css", "javascript", "typescript", "react", "angular", "vue",
                "node.js", "express", "spring boot", "python", "java", "rest api",
                "sql", "mysql", "postgresql", "mongodb", "git", "docker", "aws",
                "responsive design", "state management", "redux", "authentication",
                "ci/cd", "agile", "microservices", "api integration", "testing",
                "webpack", "deployment", "cloud", "database design", "full stack"
        ));

        ROLE_KEYWORDS.put("Data Analyst", Arrays.asList(
                "sql", "python", "r", "excel", "tableau", "power bi", "data visualization",
                "statistics", "data analysis", "data mining", "etl", "data warehouse",
                "reporting", "dashboard", "business intelligence", "bi", "pandas",
                "numpy", "matplotlib", "data cleaning", "data modeling", "kpi",
                "a/b testing", "hypothesis testing", "regression", "correlation",
                "pivot table", "vlookup", "data pipeline", "analytics",
                "storytelling", "presentation", "stakeholder"
        ));

        ROLE_KEYWORDS.put("DevOps Engineer", Arrays.asList(
                "docker", "kubernetes", "k8s", "jenkins", "ci/cd", "terraform",
                "ansible", "aws", "azure", "gcp", "linux", "bash", "shell scripting",
                "monitoring", "prometheus", "grafana", "elk", "logging", "nginx",
                "load balancing", "microservices", "infrastructure", "iac",
                "infrastructure as code", "git", "github actions", "gitlab ci",
                "networking", "security", "ssl", "dns", "containerization",
                "orchestration", "deployment", "automation", "scaling"
        ));

        ROLE_KEYWORDS.put("Machine Learning Engineer", Arrays.asList(
                "python", "tensorflow", "pytorch", "scikit-learn", "machine learning",
                "deep learning", "neural network", "nlp", "natural language processing",
                "computer vision", "data preprocessing", "feature engineering",
                "model training", "model evaluation", "hyperparameter tuning",
                "pandas", "numpy", "jupyter", "statistics", "linear algebra",
                "regression", "classification", "clustering", "reinforcement learning",
                "mlops", "model deployment", "a/b testing", "sql", "big data",
                "spark", "hadoop", "data pipeline", "gpu"
        ));

        ROLE_KEYWORDS.put("Product Manager", Arrays.asList(
                "product strategy", "roadmap", "user research", "market analysis",
                "competitive analysis", "agile", "scrum", "sprint planning", "backlog",
                "user stories", "stakeholder management", "data driven", "kpi",
                "metrics", "a/b testing", "mvp", "product lifecycle", "go to market",
                "cross functional", "leadership", "communication", "prioritization",
                "wireframe", "prototype", "user experience", "customer feedback",
                "analytics", "jira", "confluence", "product requirements",
                "business case", "roi", "market research"
        ));

        ROLE_KEYWORDS.put("UI/UX Designer", Arrays.asList(
                "figma", "sketch", "adobe xd", "user research", "wireframe",
                "prototype", "usability testing", "user interface", "user experience",
                "interaction design", "visual design", "typography", "color theory",
                "responsive design", "accessibility", "a11y", "design system",
                "component library", "information architecture", "user flow",
                "persona", "journey map", "heuristic evaluation", "css", "html",
                "design thinking", "empathy", "iteration", "handoff", "collaboration",
                "mobile design", "web design", "brand identity"
        ));

        ROLE_KEYWORDS.put("QA Engineer", Arrays.asList(
                "testing", "test automation", "selenium", "cypress", "jest", "junit",
                "manual testing", "regression testing", "integration testing",
                "unit testing", "performance testing", "load testing", "api testing",
                "postman", "test plan", "test cases", "bug tracking", "jira",
                "defect management", "quality assurance", "continuous testing",
                "ci/cd", "agile", "bdd", "tdd", "test driven development",
                "cross browser testing", "mobile testing", "security testing",
                "sql", "automation framework", "reporting", "test strategy"
        ));

        ROLE_KEYWORDS.put("Mobile Developer", Arrays.asList(
                "android", "ios", "react native", "flutter", "swift", "kotlin",
                "java", "dart", "mobile development", "responsive", "ui/ux",
                "rest api", "api integration", "sqlite", "realm", "firebase",
                "push notifications", "app store", "google play", "mvvm", "mvc",
                "state management", "performance optimization", "testing",
                "debugging", "git", "agile", "ci/cd", "user experience",
                "material design", "cross platform", "native", "hybrid",
                "mobile security", "offline storage"
        ));

        ROLE_KEYWORDS.put("Cloud Engineer", Arrays.asList(
                "aws", "azure", "gcp", "cloud computing", "ec2", "s3", "lambda",
                "cloudformation", "terraform", "docker", "kubernetes",
                "serverless", "iaas", "paas", "saas", "vpc", "networking",
                "load balancing", "auto scaling", "monitoring", "cloudwatch",
                "security", "iam", "encryption", "compliance", "cost optimization",
                "high availability", "disaster recovery", "ci/cd", "devops",
                "linux", "scripting", "automation", "microservices", "api gateway"
        ));

        ROLE_KEYWORDS.put("Cybersecurity Analyst", Arrays.asList(
                "security", "vulnerability assessment", "penetration testing",
                "siem", "firewall", "ids", "ips", "incident response",
                "threat analysis", "malware analysis", "encryption", "ssl", "tls",
                "authentication", "authorization", "compliance", "gdpr", "iso 27001",
                "risk assessment", "security audit", "network security",
                "endpoint security", "soc", "forensics", "owasp", "phishing",
                "access control", "identity management", "security monitoring",
                "log analysis", "linux", "python", "scripting"
        ));

        ROLE_KEYWORDS.put("Business Analyst", Arrays.asList(
                "requirements gathering", "business analysis", "stakeholder management",
                "process improvement", "data analysis", "sql", "excel", "power bi",
                "tableau", "agile", "scrum", "user stories", "use cases",
                "business process", "bpmn", "gap analysis", "swot", "roi",
                "project management", "documentation", "uml", "wireframe",
                "functional requirements", "non-functional requirements",
                "change management", "communication", "presentation",
                "problem solving", "critical thinking", "jira", "confluence"
        ));

        ROLE_KEYWORDS.put("Database Administrator", Arrays.asList(
                "sql", "mysql", "postgresql", "oracle", "sql server", "mongodb",
                "database design", "normalization", "indexing", "query optimization",
                "stored procedures", "triggers", "backup", "recovery",
                "replication", "clustering", "high availability", "performance tuning",
                "data migration", "etl", "security", "access control", "encryption",
                "monitoring", "linux", "shell scripting", "automation",
                "nosql", "redis", "data modeling", "schema design",
                "disaster recovery", "capacity planning"
        ));
    }

    // =====================================================
    // CRUD Operations
    // =====================================================

    public ResumeDTO createResume(ResumeDTO dto) {
        Resume resume = Resume.builder()
                .userId(dto.getUserId())
                .title(dto.getTitle() != null ? dto.getTitle() : "Untitled Resume")
                .templateId(dto.getTemplateId())
                .personalDetails(dto.getPersonalDetails())
                .workExperience(dto.getWorkExperience())
                .education(dto.getEducation())
                .projects(dto.getProjects())
                .skills(dto.getSkills())
                .certifications(dto.getCertifications())
                .languages(dto.getLanguages())
                .customSections(dto.getCustomSections())
                .accentColor(dto.getAccentColor())
                .fontFamily(dto.getFontFamily())
                .build();

        Resume saved = resumeRepository.save(resume);
        return toDTO(saved);
    }

    public ResumeDTO updateResume(String id, ResumeDTO dto) {
        Resume resume = resumeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Resume not found with id: " + id));

        if (dto.getTitle() != null) resume.setTitle(dto.getTitle());
        if (dto.getTemplateId() != null) resume.setTemplateId(dto.getTemplateId());
        if (dto.getPersonalDetails() != null) resume.setPersonalDetails(dto.getPersonalDetails());
        if (dto.getWorkExperience() != null) resume.setWorkExperience(dto.getWorkExperience());
        if (dto.getEducation() != null) resume.setEducation(dto.getEducation());
        if (dto.getProjects() != null) resume.setProjects(dto.getProjects());
        if (dto.getSkills() != null) resume.setSkills(dto.getSkills());
        if (dto.getCertifications() != null) resume.setCertifications(dto.getCertifications());
        if (dto.getLanguages() != null) resume.setLanguages(dto.getLanguages());
        if (dto.getCustomSections() != null) resume.setCustomSections(dto.getCustomSections());
        if (dto.getAccentColor() != null) resume.setAccentColor(dto.getAccentColor());
        if (dto.getFontFamily() != null) resume.setFontFamily(dto.getFontFamily());

        Resume saved = resumeRepository.save(resume);
        return toDTO(saved);
    }

    public List<ResumeDTO> getResumesByUser(String userId) {
        return resumeRepository.findByUserIdOrderByUpdatedAtDesc(userId)
                .stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public ResumeDTO getResumeById(String id) {
        Resume resume = resumeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Resume not found with id: " + id));
        return toDTO(resume);
    }

    public void deleteResume(String id) {
        if (!resumeRepository.existsById(id)) {
            throw new RuntimeException("Resume not found with id: " + id);
        }
        resumeRepository.deleteById(id);
    }

    public Resume getResumeEntity(String id) {
        return resumeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Resume not found with id: " + id));
    }

    // =====================================================
    // ATS Score Calculation
    // =====================================================

    /**
     * Calculate an ATS resume score based on job role keyword matching,
     * section completeness, and optional job description analysis.
     */
    public ResumeScoreDTO calculateScore(String id, String jobRole, String jobDescription) {
        Resume resume = getResumeEntity(id);

        // 1. Build the full resume text for keyword matching
        String resumeText = buildResumeText(resume);

        // 2. Get keywords for the role
        List<String> roleKeywords = ROLE_KEYWORDS.getOrDefault(jobRole,
                ROLE_KEYWORDS.get("Software Engineer"));

        // 3. Add keywords from job description if provided
        Set<String> combinedKeywords = new LinkedHashSet<>(roleKeywords);
        if (jobDescription != null && !jobDescription.isBlank()) {
            List<String> jdKeywords = extractKeywordsFromJobDescription(jobDescription);
            combinedKeywords.addAll(jdKeywords);
        }

        // 4. Perform keyword matching (case-insensitive)
        String resumeTextLower = resumeText.toLowerCase();
        List<String> matched = new ArrayList<>();
        List<String> missing = new ArrayList<>();

        for (String keyword : combinedKeywords) {
            String keywordLower = keyword.toLowerCase();
            // ATS checks for the exact keyword phrase matching
            if (resumeTextLower.contains(keywordLower)) {
                matched.add(keyword);
            } else {
                missing.add(keyword);
            }
        }

        int totalKeywords = combinedKeywords.size();
        int keywordMatchPct = totalKeywords > 0
                ? (int) Math.round((double) matched.size() / totalKeywords * 100) : 0;

        // 5. Calculate category scores based on advanced ATS formula
        Map<String, Integer> categoryScores = new LinkedHashMap<>();
        List<String> suggestions = new ArrayList<>();

        double skillsMatch = totalKeywords > 0
                ? ((double) matched.size() / totalKeywords * 100.0) : 0.0;
        double experienceMatch = scoreExperienceQualityOutOf100(resume.getWorkExperience());
        double educationMatch = scoreEducationMatch(resume.getEducation());
        double formattingScore = scoreFormattingMatch(resume);

        int overallScore = (int) Math.round(
                (0.4 * skillsMatch) +
                (0.3 * experienceMatch) +
                (0.2 * educationMatch) +
                (0.1 * formattingScore)
        );

        categoryScores.put("Skills Match", (int) Math.round(skillsMatch));
        categoryScores.put("Experience Match", (int) Math.round(experienceMatch));
        categoryScores.put("Education Match", (int) Math.round(educationMatch));
        categoryScores.put("Formatting Score", (int) Math.round(formattingScore));

        if (skillsMatch < 75) {
            suggestions.add("Add more relevant keywords for the " + jobRole + " role. Focus on: "
                    + missing.stream().limit(5).collect(Collectors.joining(", ")) + ".");
        }
        if (experienceMatch < 75) {
            suggestions.add("Enhance work experience entries with detailed descriptions, dates, and roles.");
        }
        if (educationMatch < 75) {
            suggestions.add("Add your educational qualifications with institution, degree, and dates.");
        }
        if (formattingScore < 100) {
            suggestions.add("Ensure all basic personal details (name, email, phone) are complete for optimal parsing.");
        }

        // Add overall assessment
        if (overallScore >= 90) {
            suggestions.add(0, "🎯 Excellent match (90-100%). Your resume is very well-aligned with the " + jobRole + " role.");
        } else if (overallScore >= 75) {
            suggestions.add(0, "✅ Good chance (75-89%). A few targeted improvements can make your resume stand out.");
        } else if (overallScore >= 60) {
            suggestions.add(0, "⚠️ Average (60-74%). Consider adding more relevant keywords and strengthening your experience section.");
        } else {
            suggestions.add(0, "🔴 Needs improvement (Below 60%). Significant improvements needed to pass ATS filters for " + jobRole + ".");
        }

        return ResumeScoreDTO.builder()
                .overallScore(overallScore)
                .jobRole(jobRole)
                .keywordMatchPercentage(keywordMatchPct)
                .matchedKeywords(matched)
                .missingKeywords(missing)
                .categoryScores(categoryScores)
                .suggestions(suggestions)
                .build();
    }

    // =====================================================
    // Helpers
    // =====================================================

    /**
     * Build a single text blob from all resume sections for keyword matching.
     */
    private String buildResumeText(Resume resume) {
        StringBuilder sb = new StringBuilder();

        // Personal details (including summary)
        if (resume.getPersonalDetails() != null) {
            try {
                Map<String, Object> pd = objectMapper.readValue(resume.getPersonalDetails(),
                        new TypeReference<>() {});
                pd.values().forEach(v -> {
                    if (v != null) sb.append(v.toString()).append(" ");
                });
            } catch (Exception ignored) {
                sb.append(resume.getPersonalDetails()).append(" ");
            }
        }

        // Skills
        if (resume.getSkills() != null) {
            try {
                List<Map<String, Object>> skills = objectMapper.readValue(resume.getSkills(),
                        new TypeReference<>() {});
                skills.forEach(s -> {
                    if (s.get("name") != null) sb.append(s.get("name")).append(" ");
                });
            } catch (Exception ignored) {
                sb.append(resume.getSkills()).append(" ");
            }
        }

        // Work experience
        appendJsonArrayField(sb, resume.getWorkExperience(), "role", "company", "description");

        // Projects
        appendJsonArrayField(sb, resume.getProjects(), "title", "techStack", "description");

        // Education
        appendJsonArrayField(sb, resume.getEducation(), "institution", "degree");

        // Certifications
        appendJsonArrayField(sb, resume.getCertifications(), "name", "issuer");

        // Languages
        appendJsonArrayField(sb, resume.getLanguages(), "name", "proficiency");

        return sb.toString();
    }

    /**
     * Append specific fields from a JSON array string to a StringBuilder.
     */
    private void appendJsonArrayField(StringBuilder sb, String json, String... fields) {
        if (json == null || json.isBlank()) return;
        try {
            List<Map<String, Object>> items = objectMapper.readValue(json, new TypeReference<>() {});
            for (Map<String, Object> item : items) {
                for (String field : fields) {
                    Object val = item.get(field);
                    if (val != null && !val.toString().isBlank()) {
                        sb.append(val.toString()).append(" ");
                    }
                }
            }
        } catch (Exception ignored) {
            sb.append(json).append(" ");
        }
    }

    /**
     * Extract meaningful keywords from a free-text job description.
     */
    private List<String> extractKeywordsFromJobDescription(String jobDescription) {
        List<String> extracted = new ArrayList<>();
        String text = jobDescription.toLowerCase();

        // Check for common tech/role keywords in the JD
        List<String> allPossibleKeywords = Arrays.asList(
                "java", "python", "javascript", "typescript", "react", "angular", "vue",
                "node.js", "express", "spring boot", "django", "flask", "c++", "c#",
                "rust", "go", "golang", "ruby", "php", "scala", "r",
                "sql", "mysql", "postgresql", "mongodb", "redis", "elasticsearch",
                "docker", "kubernetes", "aws", "azure", "gcp", "terraform", "ansible",
                "jenkins", "ci/cd", "git", "github", "gitlab",
                "rest api", "graphql", "grpc", "microservices", "serverless",
                "machine learning", "deep learning", "nlp", "data science", "ai",
                "html", "css", "sass", "tailwind", "bootstrap", "webpack",
                "agile", "scrum", "kanban", "jira", "confluence",
                "testing", "selenium", "cypress", "jest", "junit",
                "figma", "sketch", "adobe", "photoshop", "illustrator",
                "excel", "power bi", "tableau", "looker",
                "communication", "leadership", "teamwork", "problem solving",
                "critical thinking", "project management", "stakeholder",
                "data analysis", "data visualization", "reporting", "dashboard",
                "security", "encryption", "authentication", "oauth", "jwt",
                "linux", "bash", "scripting", "networking",
                "system design", "architecture", "scalability", "performance",
                "firebase", "supabase", "vercel", "netlify", "heroku"
        );

        for (String kw : allPossibleKeywords) {
            if (text.contains(kw) && !extracted.contains(kw)) {
                extracted.add(kw);
            }
        }

        return extracted;
    }

    /**
     * Score work experience quality — checks for descriptions, dates, roles.
     * Normalized out of 100.
     */
    private int scoreExperienceQualityOutOf100(String expJson) {
        if (expJson == null || expJson.isBlank() || expJson.equals("[]")) return 0;
        try {
            List<Map<String, Object>> entries = objectMapper.readValue(expJson,
                    new TypeReference<>() {});
            if (entries.isEmpty()) return 0;

            double totalEntryScore = 0;
            for (Map<String, Object> entry : entries) {
                int entryScore = 0;
                boolean hasRole = entry.get("role") != null && !entry.get("role").toString().isBlank();
                boolean hasCompany = entry.get("company") != null && !entry.get("company").toString().isBlank();
                boolean hasDescription = entry.get("description") != null
                        && entry.get("description").toString().length() > 20;
                boolean hasDates = entry.get("startDate") != null && !entry.get("startDate").toString().isBlank();

                if (hasRole) entryScore += 25;
                if (hasCompany) entryScore += 25;
                if (hasDescription) entryScore += 25;
                if (hasDates) entryScore += 25;
                
                totalEntryScore += entryScore;
            }
            
            return (int) Math.round(totalEntryScore / entries.size());
        } catch (Exception e) {
            return 0;
        }
    }

    private int scoreEducationMatch(String eduJson) {
        if (eduJson == null || eduJson.isBlank() || eduJson.equals("[]")) return 0;
        try {
            List<Map<String, Object>> entries = objectMapper.readValue(eduJson,
                    new TypeReference<>() {});
            if (entries.isEmpty()) return 0;

            double bestScore = 0;
            for (Map<String, Object> entry : entries) {
                int score = 0;
                if (entry.get("institution") != null && !entry.get("institution").toString().isBlank()) score += 40;
                if (entry.get("degree") != null && !entry.get("degree").toString().isBlank()) score += 40;
                if (entry.get("startDate") != null && !entry.get("startDate").toString().isBlank()) score += 10;
                if (entry.get("endDate") != null && !entry.get("endDate").toString().isBlank()) score += 10;
                if (score > bestScore) bestScore = score;
            }
            return (int) bestScore;
        } catch (Exception e) {
            return 0;
        }
    }

    private int scoreFormattingMatch(Resume resume) {
        int score = 100; // Base score for ATS friendly template without images/tables
        // Deduct points for missing core sections (Proper section headings)
        if (resume.getPersonalDetails() == null || resume.getPersonalDetails().isBlank() || resume.getPersonalDetails().equals("{}")) score -= 25;
        if (resume.getWorkExperience() == null || resume.getWorkExperience().isBlank() || resume.getWorkExperience().equals("[]")) score -= 25;
        if (resume.getEducation() == null || resume.getEducation().isBlank() || resume.getEducation().equals("[]")) score -= 25;
        if (resume.getSkills() == null || resume.getSkills().isBlank() || resume.getSkills().equals("[]")) score -= 25;
        return Math.max(score, 0);
    }

    private ResumeDTO toDTO(Resume r) {
        return ResumeDTO.builder()
                .id(r.getId())
                .userId(r.getUserId())
                .title(r.getTitle())
                .templateId(r.getTemplateId())
                .personalDetails(r.getPersonalDetails())
                .workExperience(r.getWorkExperience())
                .education(r.getEducation())
                .projects(r.getProjects())
                .skills(r.getSkills())
                .certifications(r.getCertifications())
                .languages(r.getLanguages())
                .customSections(r.getCustomSections())
                .accentColor(r.getAccentColor())
                .fontFamily(r.getFontFamily())
                .createdAt(r.getCreatedAt() != null ? r.getCreatedAt().toString() : null)
                .updatedAt(r.getUpdatedAt() != null ? r.getUpdatedAt().toString() : null)
                .build();
    }
}
