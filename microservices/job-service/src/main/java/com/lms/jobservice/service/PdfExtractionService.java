package com.lms.jobservice.service;

import com.lms.jobservice.dto.JobDto;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
public class PdfExtractionService {

    private static final List<String> COMMON_SKILLS = Arrays.asList(
            "Java", "Spring Boot", "Hibernate", "JPA", "SQL", "MySQL", "PostgreSQL", "Oracle",
            "MongoDB", "Redis", "HTML", "CSS", "JavaScript", "TypeScript", "React", "Angular",
            "Vue", "Node.js", "Express", "Python", "Django", "Flask", "C++", "C#", "Go", "Rust",
            "Git", "Docker", "Kubernetes", "AWS", "Azure", "GCP", "DevOps", "CI/CD", "Jenkins",
            "REST API", "GraphQL", "Microservices", "Security", "OAuth", "JWT", "Jira", "Agile"
    );

    public JobDto extractJobDetails(MultipartFile file) throws IOException {
        byte[] bytes = file.getBytes();
        String text;
        try (PDDocument document = Loader.loadPDF(bytes)) {
            PDFTextStripper stripper = new PDFTextStripper();
            text = stripper.getText(document);
        }

        if (text == null || text.trim().isEmpty()) {
            throw new IllegalArgumentException("PDF file is empty or could not be parsed.");
        }

        JobDto jobDto = new JobDto();
        
        // Parse Title, Company, Location, etc.
        parseBasicDetails(text, jobDto);
        
        // Parse Salary
        parseSalary(text, jobDto);
        
        // Parse Skills
        parseSkills(text, jobDto);
        
        // Parse Sections (Description, Responsibilities, Requirements)
        parseSections(text, jobDto);

        return jobDto;
    }

    private void parseBasicDetails(String text, JobDto jobDto) {
        String[] lines = text.split("\\r?\\n");
        List<String> cleanLines = Arrays.stream(lines)
                .map(String::trim)
                .filter(line -> !line.isEmpty())
                .collect(Collectors.toList());

        // 1. Title
        String title = null;
        for (String line : cleanLines) {
            String lower = line.toLowerCase();
            if (lower.startsWith("title:") || lower.startsWith("job title:") || lower.startsWith("role:")) {
                title = line.substring(line.indexOf(":") + 1).trim();
                break;
            }
        }
        if (title == null && !cleanLines.isEmpty()) {
            // Check first few lines for standard job title keywords
            for (int i = 0; i < Math.min(5, cleanLines.size()); i++) {
                String line = cleanLines.get(i);
                String lower = line.toLowerCase();
                if (lower.contains("developer") || lower.contains("engineer") || lower.contains("manager") ||
                        lower.contains("analyst") || lower.contains("intern") || lower.contains("specialist") ||
                        lower.contains("consultant") || lower.contains("designer") || lower.contains("architect") ||
                        lower.contains("lead") || lower.contains("administrator")) {
                    title = line;
                    break;
                }
            }
        }
        if (title == null && !cleanLines.isEmpty()) {
            title = cleanLines.get(0); // fallback
        }
        jobDto.setTitle(title);

        // 2. Company
        String company = null;
        for (String line : cleanLines) {
            String lower = line.toLowerCase();
            if (lower.startsWith("company:") || lower.startsWith("company name:") || lower.startsWith("organization:") || lower.startsWith("employer:")) {
                company = line.substring(line.indexOf(":") + 1).trim();
                break;
            }
        }
        if (company == null && cleanLines.size() > 1) {
            // Look for common suffix or just take 2nd line if it's short and title isn't 2nd line
            for (int i = 0; i < Math.min(4, cleanLines.size()); i++) {
                String line = cleanLines.get(i);
                if (line.equals(title)) continue;
                String lower = line.toLowerCase();
                if (lower.contains("inc.") || lower.contains("ltd.") || lower.contains("corp.") || lower.contains("co.") ||
                        lower.contains("technologies") || lower.contains("solutions") || lower.contains("systems") || lower.contains("group")) {
                    company = line;
                    break;
                }
            }
        }
        if (company == null && cleanLines.size() > 1) {
            for (int i = 0; i < Math.min(3, cleanLines.size()); i++) {
                String line = cleanLines.get(i);
                if (!line.equals(title)) {
                    company = line;
                    break;
                }
            }
        }
        jobDto.setCompany(company != null ? company : "Unknown Company");
        
        // Derive company initial
        if (jobDto.getCompany() != null && !jobDto.getCompany().isEmpty()) {
            jobDto.setCompanyInitial(jobDto.getCompany().substring(0, 1).toUpperCase());
        }

        // 3. Location
        String location = null;
        for (String line : cleanLines) {
            String lower = line.toLowerCase();
            if (lower.startsWith("location:") || lower.startsWith("job location:") || lower.startsWith("office:")) {
                location = line.substring(line.indexOf(":") + 1).trim();
                break;
            }
        }
        if (location == null) {
            // Look for common city/state format (e.g. "San Francisco, CA" or "New York")
            Pattern cityStatePattern = Pattern.compile("\\b([A-Z][a-zA-Z\\s]+,\\s*[A-Z]{2})\\b");
            for (String line : cleanLines) {
                Matcher m = cityStatePattern.matcher(line);
                if (m.find()) {
                    location = m.group(1);
                    break;
                }
            }
        }
        jobDto.setLocation(location != null ? location : "Remote");

        // 4. Location Type
        String lowerText = text.toLowerCase();
        if (lowerText.contains("hybrid")) {
            jobDto.setLocationType("Hybrid");
        } else if (lowerText.contains("remote") || jobDto.getLocation().equalsIgnoreCase("remote")) {
            jobDto.setLocationType("Remote");
        } else {
            jobDto.setLocationType("Onsite");
        }

        // 5. Job Type
        if (lowerText.contains("part-time") || lowerText.contains("part time")) {
            jobDto.setJobType("Part-time");
        } else if (lowerText.contains("internship") || lowerText.contains("intern")) {
            jobDto.setJobType("Internship");
        } else if (lowerText.contains("contract")) {
            jobDto.setJobType("Contract");
        } else {
            jobDto.setJobType("Full-time");
        }

        // 6. Experience
        String experience = null;
        Pattern expPattern = Pattern.compile("(?i)(?:\\b\\d+\\+?\\s*(?:-\\s*\\d+)?\\s*(?:years|yrs)(?:\\s+of)?\\s+experience\\b|\\bexperience\\s*:\\s*\\d+\\+?\\s*(?:-\\s*\\d+)?\\s*(?:years|yrs)\\b)");
        Matcher expMatcher = expPattern.matcher(text);
        if (expMatcher.find()) {
            experience = expMatcher.group(0).trim();
        } else {
            // Simpler pattern for just "X+ years" or "X-Y years"
            Pattern simpleExp = Pattern.compile("\\b(\\d+\\+?\\s*(?:-\\s*\\d+)?\\s*(?:years|yrs))\\b", Pattern.CASE_INSENSITIVE);
            Matcher simpleMatcher = simpleExp.matcher(text);
            if (simpleMatcher.find()) {
                experience = simpleMatcher.group(1).trim();
            }
        }
        jobDto.setExperience(experience != null ? experience : "Entry Level");
    }

    private void parseSalary(String text, JobDto jobDto) {
        // Look for expressions like "$100,000 - $130,000", "$90k - $120k", "$80,000 - 100,000"
        // Also support currency symbols like ₹, €, £
        Pattern salaryPattern = Pattern.compile("([$₹€£]?)\\s*(\\d{1,3}(?:,\\d{3})*(?:\\s*[kK])?)\\s*(?:-|to)\\s*([$₹€£]?)\\s*(\\d{1,3}(?:,\\d{3})*(?:\\s*[kK])?)");
        Matcher matcher = salaryPattern.matcher(text);
        
        double min = 0.0;
        double max = 0.0;
        
        while (matcher.find()) {
            try {
                String minStr = matcher.group(2).toLowerCase().replaceAll(",", "").trim();
                String maxStr = matcher.group(4).toLowerCase().replaceAll(",", "").trim();
                
                double currentMin = parseSalaryValue(minStr);
                double currentMax = parseSalaryValue(maxStr);
                
                // If it's a realistic salary range (e.g. > 1000) we take it
                if (currentMax > currentMin && currentMin > 1000) {
                    min = currentMin;
                    max = currentMax;
                    break;
                }
            } catch (Exception e) {
                // Ignore parsing errors for this match and continue
            }
        }
        
        if (min > 0) {
            jobDto.setSalaryMin(min);
            jobDto.setSalaryMax(max);
            if (min >= 100000) {
                jobDto.setSalary(min / 100000.0);
            } else {
                jobDto.setSalary(min);
            }
        } else {
            jobDto.setSalaryMin(null);
            jobDto.setSalaryMax(null);
            jobDto.setSalary(null);
        }
    }

    private double parseSalaryValue(String valueStr) {
        double multiplier = 1.0;
        if (valueStr.endsWith("k")) {
            multiplier = 1000.0;
            valueStr = valueStr.substring(0, valueStr.length() - 1).trim();
        }
        return Double.parseDouble(valueStr) * multiplier;
    }

    private void parseSkills(String text, JobDto jobDto) {
        List<String> matchedSkills = new ArrayList<>();
        for (String skill : COMMON_SKILLS) {
            // Case-insensitive match with word boundaries
            // We use Pattern.quote to handle special chars like C++ or C#
            String regex = "\\b" + Pattern.quote(skill) + "\\b";
            if (skill.equals("C++") || skill.equals("C#") || skill.equals("CI/CD") || skill.equals(".NET")) {
                regex = "(?i)" + Pattern.quote(skill);
            } else {
                regex = "(?i)" + regex;
            }
            
            Pattern p = Pattern.compile(regex);
            Matcher m = p.matcher(text);
            if (m.find()) {
                matchedSkills.add(skill);
            }
        }
        jobDto.setSkills(matchedSkills);
    }

    private void parseSections(String text, JobDto jobDto) {
        // We will define key section headers
        String[] descHeaders = {"about us", "job description", "role description", "summary", "about the role", "overview", "job summary"};
        String[] respHeaders = {"responsibilities", "what you will do", "key responsibilities", "role and responsibilities", "duties", "key duties", "what you'll do"};
        String[] reqHeaders = {"requirements", "qualifications", "what we are looking for", "required skills", "what you need", "required qualifications", "experience required", "desired skills", "what you'll need"};

        int descIndex = findHeaderIndex(text, descHeaders);
        int respIndex = findHeaderIndex(text, respHeaders);
        int reqIndex = findHeaderIndex(text, reqHeaders);

        // Sort indices to know the structure of the document
        // We'll extract text between headers
        jobDto.setDescription(extractSectionText(text, descIndex, descHeaders, respIndex, reqIndex));
        jobDto.setResponsibilities(extractSectionText(text, respIndex, respHeaders, descIndex, reqIndex));
        jobDto.setRequirements(extractSectionText(text, reqIndex, reqHeaders, descIndex, respIndex));

        // Clean up or use fallback if nothing was extracted
        if (jobDto.getDescription() == null || jobDto.getDescription().trim().isEmpty()) {
            // Fallback description: take the first 500 characters of the document
            jobDto.setDescription(text.length() > 500 ? text.substring(0, 500) + "..." : text);
        }
        if (jobDto.getResponsibilities() == null || jobDto.getResponsibilities().trim().isEmpty()) {
            jobDto.setResponsibilities("See job description.");
        }
        if (jobDto.getRequirements() == null || jobDto.getRequirements().trim().isEmpty()) {
            jobDto.setRequirements("See job description.");
        }
    }

    private int findHeaderIndex(String text, String[] headers) {
        String lowerText = text.toLowerCase();
        int minIndex = -1;
        for (String header : headers) {
            int index = lowerText.indexOf(header);
            if (index != -1) {
                if (minIndex == -1 || index < minIndex) {
                    minIndex = index;
                }
            }
        }
        return minIndex;
    }

    private String extractSectionText(String text, int sectionIndex, String[] sectionHeaders, int otherIndex1, int otherIndex2) {
        if (sectionIndex == -1) {
            return "";
        }

        // Find the length of the matching header to skip it
        int headerLength = 0;
        String lowerText = text.toLowerCase();
        for (String header : sectionHeaders) {
            int idx = lowerText.indexOf(header, sectionIndex);
            if (idx == sectionIndex) {
                headerLength = header.length();
                break;
            }
        }

        int start = sectionIndex + headerLength;
        // Skip colon or newlines immediately following the header
        while (start < text.length() && (text.charAt(start) == ':' || text.charAt(start) == ' ' || text.charAt(start) == '\r' || text.charAt(start) == '\n')) {
            start++;
        }

        // The section ends where the next section starts
        int end = text.length();
        if (otherIndex1 > sectionIndex && otherIndex1 < end) {
            end = otherIndex1;
        }
        if (otherIndex2 > sectionIndex && otherIndex2 < end) {
            end = otherIndex2;
        }

        if (start >= end) {
            return "";
        }

        return text.substring(start, end).trim();
    }
}
