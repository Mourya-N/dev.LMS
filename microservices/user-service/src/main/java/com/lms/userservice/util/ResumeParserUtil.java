package com.lms.userservice.util;

import com.lms.userservice.model.*;
import com.lms.userservice.enums.ProfileType;
import java.util.*;
import java.util.regex.*;

public class ResumeParserUtil {

    public static void parseAndPopulateUser(String text, User user) {
        String lowercaseText = text.toLowerCase();
        String[] lines = text.split("\\r?\\n");
        List<String> cleanLines = new ArrayList<>();
        for (String line : lines) {
            String trimmed = line.trim();
            if (!trimmed.isEmpty()) {
                cleanLines.add(trimmed);
            }
        }

        // Identify sections
        List<String> personalLines = new ArrayList<>();
        List<String> educationLines = new ArrayList<>();
        List<String> experienceLines = new ArrayList<>();
        List<String> projectLines = new ArrayList<>();
        List<String> skillLines = new ArrayList<>();
        List<String> certificationLines = new ArrayList<>();
        List<String> languageLines = new ArrayList<>();

        String currentSection = "personal";

        Map<String, List<String>> sectionKeywords = new LinkedHashMap<>();
        sectionKeywords.put("education", Arrays.asList("education", "academic background", "academic profile", "qualification", "qualifications", "academics"));
        sectionKeywords.put("experience", Arrays.asList("experience", "work experience", "professional experience", "employment history", "employment", "work history", "internships", "professional background"));
        sectionKeywords.put("projects", Arrays.asList("projects", "personal projects", "academic projects", "technical projects", "key projects", "academic accomplishments"));
        sectionKeywords.put("skills", Arrays.asList("skills", "technical skills", "skills & expertise", "skills and expertise", "core competencies", "technologies", "key skills", "expertise"));
        sectionKeywords.put("certifications", Arrays.asList("certifications", "licenses & certifications", "certifications & licenses", "courses & certifications", "credentials", "certification"));
        sectionKeywords.put("languages", Arrays.asList("languages", "languages known", "spoken languages", "language"));

        for (String line : cleanLines) {
            String cleanLine = line.toLowerCase().replaceAll("[:\\-\\s]", "");
            boolean matchedHeader = false;
            for (Map.Entry<String, List<String>> entry : sectionKeywords.entrySet()) {
                String secName = entry.getKey();
                for (String k : entry.getValue()) {
                    String cleanK = k.replaceAll("[:\\-\\s]", "");
                    if (cleanLine.equals(cleanK) || line.toLowerCase().startsWith(k + " ") || line.toLowerCase().endsWith(" " + k)) {
                        currentSection = secName;
                        matchedHeader = true;
                        break;
                    }
                }
                if (matchedHeader) break;
            }

            if (!matchedHeader) {
                if (currentSection.equals("personal")) personalLines.add(line);
                else if (currentSection.equals("education")) educationLines.add(line);
                else if (currentSection.equals("experience")) experienceLines.add(line);
                else if (currentSection.equals("projects")) projectLines.add(line);
                else if (currentSection.equals("skills")) skillLines.add(line);
                else if (currentSection.equals("certifications")) certificationLines.add(line);
                else if (currentSection.equals("languages")) languageLines.add(line);
            }
        }

        // --- 1. Parse Personal Details ---
        // Phone/Mobile
        Matcher phoneMatcher = Pattern.compile("(\\+?\\d{1,3}[-.\\s]?)?\\(?\\d{3}\\)?[-.\\s]?\\d{3}[-.\\s]?\\d{4}").matcher(text);
        String parsedPhone = null;
        if (phoneMatcher.find()) {
            parsedPhone = phoneMatcher.group();
        } else {
            Matcher phoneMatcher2 = Pattern.compile("\\+?\\d{10,12}").matcher(text);
            if (phoneMatcher2.find()) {
                parsedPhone = phoneMatcher2.group();
            }
        }
        if (parsedPhone != null) {
            String cleanedPhone = parsedPhone.replaceAll("[^\\d+]", "");
            if (!cleanedPhone.startsWith("+")) {
                if (cleanedPhone.length() == 10) {
                    cleanedPhone = "+91" + cleanedPhone;
                } else if (cleanedPhone.length() == 12 && cleanedPhone.startsWith("91")) {
                    cleanedPhone = "+" + cleanedPhone;
                }
            }
            if (cleanedPhone.matches("^\\+[1-9]\\d{6,14}$")) {
                // Do not overwrite registered unique mobile number to avoid validation and duplicate key violations.
                // user.setMobile(cleanedPhone);
            }
        }

        // LinkedIn Url
        Matcher liMatcher = Pattern.compile("linkedin\\.com/in/[a-zA-Z0-9_-]+", Pattern.CASE_INSENSITIVE).matcher(text);
        if (liMatcher.find()) {
            user.setLinkedinUrl(safeTrim("https://" + liMatcher.group(), 255));
        }

        // Github Url
        Matcher ghMatcher = Pattern.compile("github\\.com/[a-zA-Z0-9_-]+", Pattern.CASE_INSENSITIVE).matcher(text);
        if (ghMatcher.find()) {
            user.setGithubUrl(safeTrim("https://" + ghMatcher.group(), 255));
        }

        // Name
        List<String> stopWords = Arrays.asList("resume", "curriculum", "vitae", "cv", "page", "contact", "email", "phone", "profile", "education", "experience", "skills", "projects");
        for (String line : personalLines) {
            String[] words = line.split("\\s+");
            boolean isStopWord = false;
            for (String w : words) {
                if (stopWords.contains(w.toLowerCase())) {
                    isStopWord = true;
                    break;
                }
            }
            boolean allCapitalized = true;
            for (String w : words) {
                if (!w.isEmpty() && !Character.isUpperCase(w.charAt(0)) && !Character.isAlphabetic(w.charAt(0))) {
                    allCapitalized = false;
                    break;
                }
            }
            if (words.length >= 2 && words.length <= 4 && !isStopWord && allCapitalized) {
                user.setName(safeTrim(line, 255));
                break;
            }
        }

        // Bio/Summary
        if (personalLines.size() > 1) {
            StringBuilder bioBuilder = new StringBuilder();
            for (String line : personalLines) {
                if (line.length() > 40 && !line.contains("@") && !line.contains("http")) {
                    bioBuilder.append(line).append(" ");
                }
            }
            if (bioBuilder.length() > 0) {
                user.setBio(bioBuilder.toString().trim());
            }
        }

        // --- 2. Parse Skills ---
        List<String> commonSkills = Arrays.asList(
            "Java", "Python", "JavaScript", "TypeScript", "React", "Angular", "Vue",
            "Spring Boot", "Node.js", "Express", "SQL", "MySQL", "PostgreSQL", "MongoDB",
            "HTML", "CSS", "Tailwind", "Git", "Docker", "Kubernetes", "C++", "C#", "AWS",
            "REST API", "Microservices", "Hibernate", "Flask", "Django", "Machine Learning", "Data Science"
        );
        Set<String> foundSkills = new LinkedHashSet<>();
        for (String skill : commonSkills) {
            Pattern p = Pattern.compile("\\b" + Pattern.quote(skill) + "\\b", Pattern.CASE_INSENSITIVE);
            if (p.matcher(text).find()) {
                foundSkills.add(skill);
            }
        }
        for (String line : skillLines) {
            String[] parts = line.split("[,|•-]");
            for (String part : parts) {
                String trimmed = part.trim();
                if (trimmed.length() > 1 && trimmed.length() < 35) {
                    foundSkills.add(trimmed);
                }
            }
        }
        if (!foundSkills.isEmpty()) {
            user.setSkills(new ArrayList<>(foundSkills));
        }

        // --- 3. Parse Education ---
        List<UserEducation> educationList = new ArrayList<>();
        if (!educationLines.isEmpty()) {
            List<String> degreeKeywords = Arrays.asList("b.tech", "b.e.", "b.sc", "m.tech", "m.sc", "bca", "mca", "bachelor", "master", "degree", "phd", "intermediate", "high school", "diploma");
            List<String> instKeywords = Arrays.asList("university", "college", "school", "institute", "academy", "skit", "vit", "iit", "nit");

            UserEducation currentEdu = null;
            for (String line : educationLines) {
                boolean hasDegree = false;
                for (String dk : degreeKeywords) {
                    if (Pattern.compile("\\b" + Pattern.quote(dk) + "\\b", Pattern.CASE_INSENSITIVE).matcher(line).find()) {
                        hasDegree = true;
                        break;
                    }
                }
                boolean hasInst = false;
                for (String ik : instKeywords) {
                    if (Pattern.compile(Pattern.quote(ik), Pattern.CASE_INSENSITIVE).matcher(line).find()) {
                        hasInst = true;
                        break;
                    }
                }

                boolean isNewEntry = (hasInst || hasDegree) && (currentEdu == null || (currentEdu.getInstitution() != null && !currentEdu.getInstitution().isEmpty() && !currentEdu.getDegree().equals("Degree")));

                if (isNewEntry || currentEdu == null) {
                    if (currentEdu != null) educationList.add(currentEdu);
                    currentEdu = new UserEducation();
                    currentEdu.setInstitution(hasInst ? safeTrim(line, 255) : "");
                    currentEdu.setDegree(hasDegree ? safeTrim(line, 255) : "Degree");
                }

                if (currentEdu != null) {
                    Matcher yearMatcher = Pattern.compile("\\b(19|20)\\d{2}\\b").matcher(line);
                    List<String> years = new ArrayList<>();
                    while (yearMatcher.find()) {
                        years.add(yearMatcher.group());
                    }
                    if (years.size() > 0) {
                        currentEdu.setStartDate(safeTrim(years.get(0), 50));
                        if (years.size() > 1) {
                            currentEdu.setEndDate(safeTrim(years.get(1), 50));
                        }
                    } else if (line.toLowerCase().contains("gpa") || line.toLowerCase().contains("cgpa") || line.contains("%")) {
                        currentEdu.setGpa(safeTrim(line.replaceAll("(?i)gpa|cgpa|percentage|:", ""), 255));
                    } else if (currentEdu.getInstitution() == null || currentEdu.getInstitution().isEmpty()) {
                        currentEdu.setInstitution(safeTrim(line, 255));
                    } else if (currentEdu.getDegree().equals("Degree")) {
                        currentEdu.setDegree(safeTrim(line, 255));
                    }
                }
            }
            if (currentEdu != null) educationList.add(currentEdu);
        }
        if (!educationList.isEmpty()) {
            user.setEducationHistory(educationList);
            if (user.getCollegeName() == null || user.getCollegeName().isEmpty()) {
                user.setCollegeName(safeTrim(educationList.get(0).getInstitution(), 255));
            }
        }

        // --- 4. Parse Work Experience / Internships ---
        List<UserInternship> internshipsList = new ArrayList<>();
        if (!experienceLines.isEmpty()) {
            UserInternship currentExp = null;
            for (String line : experienceLines) {
                boolean hasDate = Pattern.compile("\\b(19|20)\\d{2}\\b").matcher(line).find() || line.toLowerCase().contains("present");
                boolean isShortLine = line.length() > 0 && line.length() < 60 && !line.contains(".");

                boolean isNewEntry = (isShortLine || hasDate) && (currentExp == null || (currentExp.getDescription() != null && currentExp.getDescription().length() > 20));

                if (isNewEntry || currentExp == null) {
                    if (currentExp != null) internshipsList.add(currentExp);
                    currentExp = new UserInternship();
                    currentExp.setRole(isShortLine && !hasDate ? safeTrim(line, 255) : "Role");
                    currentExp.setCompany("");
                    currentExp.setDescription("");
                }

                if (currentExp != null) {
                    if (hasDate) {
                        Matcher dateMatcher = Pattern.compile("\\b\\w+\\s+(19|20)\\d{2}\\b").matcher(line);
                        List<String> dates = new ArrayList<>();
                        while (dateMatcher.find()) {
                            dates.add(dateMatcher.group());
                        }
                        if (dates.isEmpty()) {
                            Matcher dateMatcher2 = Pattern.compile("\\b(19|20)\\d{2}\\b").matcher(line);
                            while (dateMatcher2.find()) {
                                dates.add(dateMatcher2.group());
                            }
                        }
                        if (dates.size() > 0) {
                            currentExp.setStartDate(safeTrim(dates.get(0), 50));
                            if (dates.size() > 1) {
                                currentExp.setEndDate(safeTrim(dates.get(1), 50));
                            } else if (line.toLowerCase().contains("present")) {
                                currentExp.setEndDate("Present");
                            }
                        }
                    } else if ((currentExp.getCompany() == null || currentExp.getCompany().isEmpty()) && isShortLine && !line.equals(currentExp.getRole())) {
                        currentExp.setCompany(safeTrim(line, 255));
                    } else if (!line.equals(currentExp.getRole())) {
                        String desc = currentExp.getDescription();
                        currentExp.setDescription((desc != null && !desc.isEmpty() ? desc + "\n" : "") + line);
                    }
                }
            }
            if (currentExp != null) internshipsList.add(currentExp);
        }
        if (!internshipsList.isEmpty()) {
            user.setInternships(internshipsList);
            user.setProfileType(ProfileType.EXPERIENCED);
            if (user.getCurrentCompany() == null || user.getCurrentCompany().isEmpty()) {
                user.setCurrentCompany(safeTrim(internshipsList.get(0).getCompany(), 255));
                user.setCurrentJobTitle(safeTrim(internshipsList.get(0).getRole(), 255));
            }
        } else {
            user.setProfileType(ProfileType.FRESHER);
        }

        // --- 5. Parse Projects ---
        List<UserProject> projectList = new ArrayList<>();
        if (!projectLines.isEmpty()) {
            UserProject currentProj = null;
            for (String line : projectLines) {
                boolean isShortLine = line.length() > 0 && line.length() < 60 && !line.contains(".");
                boolean isNewProject = isShortLine && (currentProj == null || (currentProj.getDescription() != null && currentProj.getDescription().length() > 20));

                if (isNewProject || currentProj == null) {
                    if (currentProj != null) projectList.add(currentProj);
                    currentProj = new UserProject();
                    currentProj.setTitle(isShortLine ? safeTrim(line, 255) : "Project Title");
                    currentProj.setTechStack("");
                    currentProj.setDescription("");
                    currentProj.setLink("");
                } else if (currentProj != null) {
                    if (line.toLowerCase().contains("tech") || line.toLowerCase().contains("stack") || line.contains(" - ")) {
                        currentProj.setTechStack(safeTrim(line.replaceAll("(?i)tech\\s*stack|technologies|tools|:", ""), 255));
                    } else if (line.toLowerCase().contains("http") || line.toLowerCase().contains("github.com")) {
                        currentProj.setLink(safeTrim(line, 500));
                    } else if (!line.equals(currentProj.getTitle())) {
                        String desc = currentProj.getDescription();
                        currentProj.setDescription((desc != null && !desc.isEmpty() ? desc + "\n" : "") + line);
                    }
                }
            }
            if (currentProj != null) projectList.add(currentProj);
        }
        if (!projectList.isEmpty()) {
            user.setProjects(projectList);
        }

        // --- 6. Parse Certifications ---
        List<UserCertification> certificationsList = new ArrayList<>();
        if (!certificationLines.isEmpty()) {
            for (String line : certificationLines) {
                if (line.length() > 4) {
                    String[] parts = line.split(" - | — |,");
                    UserCertification cert = new UserCertification();
                    if (parts.length > 1) {
                        cert.setName(safeTrim(parts[0], 255));
                        cert.setIssuer(safeTrim(parts[1], 255));
                        if (parts.length > 2) {
                            cert.setDate(safeTrim(parts[2], 50));
                        }
                    } else {
                        cert.setName(safeTrim(line, 255));
                    }
                    certificationsList.add(cert);
                }
            }
        }
        if (!certificationsList.isEmpty()) {
            user.setCertifications(certificationsList);
        }

        // --- 7. Parse Languages ---
        List<UserLanguage> languagesList = new ArrayList<>();
        if (!languageLines.isEmpty()) {
            for (String line : languageLines) {
                String[] parts = line.split(" - | — |,");
                UserLanguage lang = new UserLanguage();
                lang.setName(safeTrim(parts[0], 100));
                lang.setProficiency(safeTrim(parts.length > 1 ? parts[1] : "Full Professional", 100));
                languagesList.add(lang);
            }
        }
        if (!languagesList.isEmpty()) {
            user.setLanguages(languagesList);
        }
    }

    private static String safeTrim(String val, int maxLength) {
        if (val == null) return null;
        String trimmed = val.trim();
        if (trimmed.length() <= maxLength) {
            return trimmed;
        }
        return trimmed.substring(0, maxLength);
    }
}
