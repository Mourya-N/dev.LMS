package com.lms.courseservice.service;

import com.lms.courseservice.dto.*;
import com.lms.courseservice.model.Course;
import com.lms.courseservice.model.CourseVisibility;
import com.lms.courseservice.model.CourseFAQ;
import com.lms.courseservice.repository.CourseRepository;
import com.lms.courseservice.repository.CourseInstructorRepository;
import com.lms.courseservice.repository.CourseReviewRepository;
import com.lms.courseservice.repository.CourseFAQRepository;
import com.lms.courseservice.model.CourseInstructor;
import com.lms.courseservice.model.CourseReview;
import com.lms.courseservice.util.SecurityUtils;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.lms.courseservice.dto.BulkCourseUploadResponseDTO;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellType;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.kafka.core.KafkaTemplate;
import com.lms.courseservice.dto.NotificationEvent;
import com.lms.courseservice.client.UserClient;
import com.lms.courseservice.client.NotificationClient;
import com.lms.courseservice.client.ContentServiceClient;
import com.lms.courseservice.client.EnrollmentServiceClient;
import com.lms.courseservice.client.AssignmentServiceClient;
import com.lms.courseservice.client.ForumServiceClient;

@Slf4j
@Service
@RequiredArgsConstructor
public class CourseServiceImpl implements CourseService {

    private final CourseRepository courseRepository;
    private final CourseInstructorRepository courseInstructorRepository;
    private final CourseReviewRepository courseReviewRepository;
    private final CourseFAQRepository courseFAQRepository;
    private final KafkaTemplate<String, Object> kafkaTemplate;
    private final UserClient userClient;
    private final NotificationClient notificationClient;
    private final ContentServiceClient contentServiceClient;
    private final EnrollmentServiceClient enrollmentServiceClient;
    private final AssignmentServiceClient assignmentServiceClient;
    private final ForumServiceClient forumServiceClient;

    @Override
    public CourseResponseDTO createCourse(CourseRequestDTO dto) {
        if (dto.getDescription() != null && getWordCount(dto.getDescription()) > 250) {
            throw new IllegalArgumentException("Description cannot exceed 250 words");
        }
        Course course = Course.builder()
                .id(UUID.randomUUID().toString())
                .title(dto.getTitle())
                .subtitle(dto.getSubtitle())
                .description(dto.getDescription())
                .language(dto.getLanguage())
                .category(dto.getCategory())
                .tags(dto.getTags())
                .price(dto.getPrice())
                .thumbnailUrl(dto.getThumbnailUrl())
                .certificateSampleUrl(dto.getCertificateSampleUrl())
                .isFree(dto.getIsFree() != null ? dto.getIsFree() : true)
                .visibility(CourseVisibility.valueOf(dto.getVisibility()))
                .organizationId(dto.getOrganizationId())
                .createdByAdminId(dto.getCreatedByAdminId())
                .level(dto.getLevel())
                .duration(dto.getDuration())
                .isPublished(false)
                .isDeleted(false)
                .build();
        Course savedCourse = courseRepository.save(course);
        CourseResponseDTO responseDto = mapToDTO(savedCourse);

        // Publish course added event to Kafka
        try {
            LMSNotificationEvent lmsEvent = LMSNotificationEvent.builder()
                    .eventType("COURSE_PUBLISHED")
                    .referenceId(null)
                    .title("New Course Added")
                    .message("A new course has been added: " + savedCourse.getTitle())
                    .courseId(savedCourse.getId())
                    .redirectUrl("/student/courses/" + savedCourse.getId())
                    .createdAt(java.time.LocalDateTime.now())
                    .build();
            kafkaTemplate.send("course-events", lmsEvent);
        } catch (Exception e) {
            log.error("Failed to send Kafka course added event to course-events: {}", e.getMessage());
        }

        try {
            NotificationEvent event = NotificationEvent.builder()
                    .type(NotificationEvent.NotificationType.BOTH)
                    .organizationId(savedCourse.getOrganizationId())
                    .courseId(savedCourse.getId())
                    .subject("New Course Added")
                    .message("A new course has been added: " + savedCourse.getTitle())
                    .link("/student/courses/" + savedCourse.getId())
                    .build();
            kafkaTemplate.send("lms-notifications", event);
        } catch (Exception e) {
            log.error("Failed to send Kafka course added event to lms-notifications: {}", e.getMessage());
        }

        return responseDto;
    }

    @Override
    public CourseResponseDTO updateCourse(String courseId, CourseRequestDTO dto) {
        if (dto.getDescription() != null && getWordCount(dto.getDescription()) > 250) {
            throw new IllegalArgumentException("Description cannot exceed 250 words");
        }
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new EntityNotFoundException("Course not found"));

        course.setTitle(dto.getTitle());
        course.setSubtitle(dto.getSubtitle());
        course.setDescription(dto.getDescription());
        course.setLanguage(dto.getLanguage());
        course.setCategory(dto.getCategory());
        course.setTags(dto.getTags());
        course.setThumbnailUrl(dto.getThumbnailUrl());
        course.setCertificateSampleUrl(dto.getCertificateSampleUrl());
        course.setPrice(dto.getPrice());
        course.setIsFree(dto.getIsFree());
        course.setVisibility(CourseVisibility.valueOf(dto.getVisibility()));
        course.setOrganizationId(dto.getOrganizationId());
        course.setCreatedByAdminId(dto.getCreatedByAdminId());
        course.setLevel(dto.getLevel());
        course.setDuration(dto.getDuration());

        return mapToDTO(courseRepository.save(course));
    }

    @Override
    @Transactional
    public void softDeleteCourse(String courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new EntityNotFoundException("Course not found"));
        
        // Delete related instructors
        List<CourseInstructor> instructors = courseInstructorRepository.findByCourseId(courseId);
        if (instructors != null && !instructors.isEmpty()) {
            courseInstructorRepository.deleteAll(instructors);
        }
        
        // Delete related reviews
        List<CourseReview> reviews = courseReviewRepository.findByCourseId(courseId);
        if (reviews != null && !reviews.isEmpty()) {
            courseReviewRepository.deleteAll(reviews);
        }

        // Delete related FAQs
        List<com.lms.courseservice.model.CourseFAQ> faqs = courseFAQRepository.findByCourseId(courseId);
        if (faqs != null && !faqs.isEmpty()) {
            courseFAQRepository.deleteAll(faqs);
        }

        // Permanently delete the course itself
        courseRepository.delete(course);
    }

    @Override
    public CourseResponseDTO publishCourse(String courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new EntityNotFoundException("Course not found"));
        course.setIsPublished(true);
        Course savedCourse = courseRepository.save(course);

        // Publish course published event to Kafka
        try {
            LMSNotificationEvent lmsEvent = LMSNotificationEvent.builder()
                    .eventType("COURSE_PUBLISHED")
                    .referenceId(null)
                    .title("New Course Published")
                    .message("A new course has been published: " + savedCourse.getTitle())
                    .courseId(savedCourse.getId())
                    .redirectUrl("/student/courses/" + savedCourse.getId())
                    .createdAt(java.time.LocalDateTime.now())
                    .build();
            kafkaTemplate.send("course-events", lmsEvent);
        } catch (Exception e) {
            log.error("Failed to send Kafka course publish event: {}", e.getMessage());
        }

        try {
            NotificationEvent event = NotificationEvent.builder()
                    .type(NotificationEvent.NotificationType.BOTH)
                    .organizationId(savedCourse.getOrganizationId())
                    .courseId(savedCourse.getId())
                    .subject("New Course Published")
                    .message("A new course has been published: " + savedCourse.getTitle())
                    .link("/student/courses/" + savedCourse.getId())
                    .build();
            kafkaTemplate.send("lms-notifications", event);
        } catch (Exception e) {
            log.error("Failed to send Kafka notification for course publishing: {}", e.getMessage());
        }

        return mapToDTO(savedCourse);
    }

    @Override
    public CourseResponseDTO unpublishCourse(String courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new EntityNotFoundException("Course not found"));
        course.setIsPublished(false);
        return mapToDTO(courseRepository.save(course));
    }

    @Override
    public CourseResponseDTO getCourseById(String courseId) {
        Course course = courseRepository.findById(courseId)
                .orElseThrow(() -> new EntityNotFoundException("Course not found"));
        if (!isCourseVisible(course)) {
            throw new EntityNotFoundException("Course not found");
        }
        return mapToDTO(course);
    }

    @Override
    public List<CourseResponseDTO> getCoursesByCategory(String category) {
        return courseRepository.findByCategoryAndIsDeletedFalseOrderByCreatedAtDesc(category)
                .stream()
                .filter(this::isCourseVisible)
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<CourseResponseDTO> getCoursesByOrg(String orgId) {
        return courseRepository.findByOrganizationIdAndIsDeletedFalseOrderByCreatedAtDesc(orgId)
                .stream()
                .filter(this::isCourseVisible)
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<CourseResponseDTO> getAllPublishedCourses() {
        return courseRepository.findByIsPublishedTrueAndIsDeletedFalseOrderByCreatedAtDesc()
                .stream()
                .filter(this::isCourseVisible)
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public List<CourseResponseDTO> getAllActiveCourses() {
        return courseRepository.findByIsDeletedFalseOrderByCreatedAtDesc()
                .stream()
                .filter(this::isCourseVisible)
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    private boolean isCourseVisible(Course course) {
        if (course.getVisibility() != CourseVisibility.PRIVATE) {
            return true;
        }

        String role = SecurityUtils.getCurrentUserRole();
        if ("SUPER_ADMIN".equals(role) || "ORG_ADMIN".equals(role)) {
            return true;
        }

        String userIdStr = SecurityUtils.getCurrentUserId();
        if (userIdStr != null) {
            try {
                Long userId = Long.parseLong(userIdStr);
                Boolean isEnrolled = enrollmentServiceClient.isEnrolled(userId, course.getId());
                return Boolean.TRUE.equals(isEnrolled);
            } catch (Exception e) {
                log.error("Failed to check enrollment for userId {} and courseId {}: {}", userIdStr, course.getId(), e.getMessage());
            }
        }
        return false;
    }

    private CourseResponseDTO mapToDTO(Course course) {
        List<CourseInstructor> instructors = courseInstructorRepository.findByCourseId(course.getId());
        String instructorName = instructors.isEmpty() ? "Instructor" : instructors.get(0).getName();

        List<CourseReview> reviews = courseReviewRepository.findByCourseId(course.getId());
        int reviewCount = reviews.size();
        double rating = reviews.stream()
                .mapToInt(CourseReview::getRating)
                .average()
                .orElse(0.0);
        rating = Math.round(rating * 10.0) / 10.0;

        return CourseResponseDTO.builder()
                .id(course.getId())
                .title(course.getTitle())
                .subtitle(course.getSubtitle())
                .description(course.getDescription())
                .language(course.getLanguage())
                .category(course.getCategory())
                .tags(course.getTags())
                .price(course.getPrice())
                .thumbnailUrl(course.getThumbnailUrl())
                .certificateSampleUrl(course.getCertificateSampleUrl())
                .isFree(course.getIsFree())
                .visibility(course.getVisibility().name())
                .organizationId(course.getOrganizationId())
                .createdByAdminId(course.getCreatedByAdminId())
                .isPublished(course.getIsPublished())
                .isDeleted(course.getIsDeleted())
                .createdAt(course.getCreatedAt())
                .updatedAt(course.getUpdatedAt())
                .level(course.getLevel())
                .duration(course.getDuration())
                .instructorName(instructorName)
                .rating(rating)
                .reviewCount(reviewCount)
                // Clone fields
                .isCloned(course.getIsCloned())
                .originalCourseId(course.getOriginalCourseId())
                .clonedAt(course.getClonedAt())
                .startDate(course.getStartDate())
                .build();
    }

    // Expected Excel columns (row 2 = headers, row 3 = instruction/example, row 4+ = data):
    // title | subtitle | description | language | category | tags | price | isFree | visibility | thumbnailUrl | certificateSampleUrl

    @Override
    public BulkCourseUploadResponseDTO bulkUploadCourses(
            MultipartFile file, String organizationId, String createdByAdminId) {

        if (file.isEmpty()) throw new IllegalArgumentException("Uploaded file is empty");
        if (!isExcelFile(file)) throw new IllegalArgumentException("Only .xlsx files are supported");

        List<CourseResponseDTO> saved = new ArrayList<>();
        List<String> errors = new ArrayList<>();

        try {
            Workbook workbook = new XSSFWorkbook(file.getInputStream());
            Sheet sheet = workbook.getSheetAt(0);

            // Validate headers at row index 1 (row 2 in Excel)
            Row headerRow = sheet.getRow(1);
            if (headerRow == null || !isValidCourseHeader(headerRow)) {
                workbook.close();
                throw new IllegalArgumentException(
                        "Invalid file format. Check column headers match the template.");
            }

            // Data starts at row index 3 (row 4 in Excel) - row 3 = instruction/example
            for (int i = 3; i <= sheet.getLastRowNum(); i++) {
                Row row = sheet.getRow(i);
                if (row == null || isRowEmpty(row)) continue;

                try {
                    String title = getCellValue(row.getCell(0));
                    if (title.isBlank()) {
                        errors.add("Row " + (i + 1) + ": title is required");
                        continue;
                    }

                    String priceStr  = getCellValue(row.getCell(6));
                    String isFreeStr = getCellValue(row.getCell(7)).toLowerCase().trim();
                    String visibility = getCellValue(row.getCell(8)).toUpperCase().trim();

                    double price = priceStr.isBlank() ? 0.0 : Double.parseDouble(priceStr);
                    boolean isFree = isFreeStr.equals("true") || isFreeStr.equals("yes") || isFreeStr.equals("1");

                    if (!List.of("PUBLIC", "PRIVATE", "ORGANIZATION_ONLY").contains(visibility)) {
                        visibility = "PUBLIC"; // default
                    }

                    // Parse comma-separated tags
                    String tagsRaw = getCellValue(row.getCell(5));
                    List<String> tags = tagsRaw.isBlank()
                            ? new ArrayList<>()
                            : Arrays.stream(tagsRaw.split(","))
                            .map(String::trim)
                            .filter(t -> !t.isEmpty())
                            .collect(Collectors.toList());

                    CourseRequestDTO dto = CourseRequestDTO.builder()
                            .title(title.trim())
                            .subtitle(getCellValue(row.getCell(1)).trim())
                            .description(getCellValue(row.getCell(2)).trim())
                            .language(getCellValue(row.getCell(3)).trim())
                            .category(getCellValue(row.getCell(4)).trim())
                            .tags(tags)
                            .price(price)
                            .isFree(isFree)
                            .visibility(visibility)
                            .thumbnailUrl(getCellValue(row.getCell(9)).trim())
                            .certificateSampleUrl(getCellValue(row.getCell(10)).trim())
                            .organizationId(organizationId)
                            .createdByAdminId(createdByAdminId)
                            .build();

                    saved.add(createCourse(dto));

                } catch (NumberFormatException ex) {
                    errors.add("Row " + (i + 1) + ": invalid price value");
                } catch (Exception ex) {
                    errors.add("Row " + (i + 1) + ": " + ex.getMessage());
                }
            }
            workbook.close();

        } catch (IOException e) {
            log.error("Failed to parse course Excel file: {}", e.getMessage());
            throw new IllegalStateException("Failed to read Excel file: " + e.getMessage());
        }

        log.info("Bulk course upload: {} saved, {} errors", saved.size(), errors.size());

        return BulkCourseUploadResponseDTO.builder()
                .totalProcessed(saved.size() + errors.size())
                .successCount(saved.size())
                .errorCount(errors.size())
                .errors(errors)
                .courses(saved)
                .build();
    }

    private boolean isExcelFile(MultipartFile file) {
        String name = file.getOriginalFilename();
        return name != null && name.toLowerCase().endsWith(".xlsx");
    }

    private boolean isValidCourseHeader(Row headerRow) {
        // Only check the first required column
        return "title".equalsIgnoreCase(getCellValue(headerRow.getCell(0)).trim());
    }

    private boolean isRowEmpty(Row row) {
        for (Cell cell : row) {
            if (cell != null && cell.getCellType() != CellType.BLANK
                    && !getCellValue(cell).isBlank()) return false;
        }
        return true;
    }

    private String getCellValue(Cell cell) {
        if (cell == null) return "";
        return switch (cell.getCellType()) {
            case STRING  -> cell.getStringCellValue();
            case NUMERIC -> {
                double val = cell.getNumericCellValue();
                // Return as integer string if it's a whole number
                yield val == Math.floor(val) ? String.valueOf((long) val) : String.valueOf(val);
            }
            case BOOLEAN -> String.valueOf(cell.getBooleanCellValue());
            default      -> "";
        };
    }

    // =========================================================================
    // CLONE COURSE
    // =========================================================================
    @Override
    @Transactional
    public CourseResponseDTO cloneCourse(CloneCourseRequestDTO dto) {
        // 1. Fetch source course
        Course source = courseRepository.findById(dto.getSourceCourseId())
                .orElseThrow(() -> new EntityNotFoundException("Source course not found: " + dto.getSourceCourseId()));

        String newCourseId = UUID.randomUUID().toString();

        // 2. Create the new (cloned) course
        Course cloned = Course.builder()
                .id(newCourseId)
                .title(dto.getNewTitle() != null && !dto.getNewTitle().isBlank() ? dto.getNewTitle() : source.getTitle() + " (Clone)")
                .subtitle(source.getSubtitle())
                .description(source.getDescription())
                .language(source.getLanguage())
                .category(source.getCategory())
                .tags(source.getTags() != null ? new ArrayList<>(source.getTags()) : new ArrayList<>())
                .price(dto.getPrice() != null ? dto.getPrice() : source.getPrice())
                .thumbnailUrl(dto.getThumbnailUrl() != null && !dto.getThumbnailUrl().isBlank() ? dto.getThumbnailUrl() : source.getThumbnailUrl())
                .certificateSampleUrl(source.getCertificateSampleUrl())
                .isFree(dto.getIsFree() != null ? dto.getIsFree() : source.getIsFree())
                .visibility(source.getVisibility())
                .organizationId(dto.getOrganizationId() != null ? dto.getOrganizationId() : source.getOrganizationId())
                .createdByAdminId(dto.getCreatedByAdminId() != null ? dto.getCreatedByAdminId() : source.getCreatedByAdminId())
                .level(source.getLevel())
                .duration(source.getDuration())
                .isPublished(false)
                .isDeleted(false)
                .isCloned(true)
                .originalCourseId(source.getId())
                .clonedAt(LocalDateTime.now())
                .startDate(dto.getStartDate())
                .build();

        courseRepository.save(cloned);
        log.info("Cloned course '{}' → new id '{}'", source.getId(), newCourseId);

        // 3. Clone sections + contents via Feign to content-service
        boolean publish = Boolean.TRUE.equals(dto.getPublishContentImmediately());
        boolean cloneSyllabus = dto.getCloneSyllabus() == null || Boolean.TRUE.equals(dto.getCloneSyllabus());
        if (cloneSyllabus) {
            try {
                List<SectionCloneDTO> sections = contentServiceClient.getSectionsByCourse(source.getId(), false);
                // Map: old section id → new section id
                Map<String, String> sectionIdMap = new HashMap<>();

                for (SectionCloneDTO origSection : sections) {
                    SectionCloneDTO newSection = SectionCloneDTO.builder()
                            .title(origSection.getTitle())
                            .description(origSection.getDescription())
                            .courseId(newCourseId)
                            .organizationId(cloned.getOrganizationId())
                            .sequenceNumber(origSection.getSequenceNumber())
                            .isFree(origSection.getIsFree())
                            .notesUrl(origSection.getNotesUrl())
                            .isPublished(false)
                            .build();

                    SectionCloneDTO savedSection = contentServiceClient.createSection(newSection);
                    sectionIdMap.put(origSection.getId(), savedSection.getId());

                    if (publish) {
                        try { contentServiceClient.publishSection(savedSection.getId()); } catch (Exception e) {
                            log.warn("Could not auto-publish section {}: {}", savedSection.getId(), e.getMessage());
                        }
                    }
                }

                // 4. Clone contents
                List<ContentCloneDTO> contents = contentServiceClient.getContentsByCourse(source.getId());
                for (ContentCloneDTO origContent : contents) {
                    String newSectionId = sectionIdMap.get(origContent.getSectionId());
                    if (newSectionId == null) continue; // skip if section wasn't mapped

                    ContentCloneDTO newContent = ContentCloneDTO.builder()
                            .title(origContent.getTitle())
                            .description(origContent.getDescription())
                            .contentType(origContent.getContentType())
                            .videoUrl(origContent.getVideoUrl())
                            .thumbnailUrl(origContent.getThumbnailUrl())
                            .duration(origContent.getDuration())
                            .sequenceNumber(origContent.getSequenceNumber())
                            .startTime(origContent.getStartTime())
                            .endTime(origContent.getEndTime())
                            .organizationId(cloned.getOrganizationId())
                            .courseId(newCourseId)
                            .sectionId(newSectionId)
                            .isGlobal(origContent.getIsGlobal())
                            .isPublished(false)
                            .build();

                    ContentCloneDTO savedContent = contentServiceClient.createContent(newContent);

                    if (publish) {
                        try { contentServiceClient.publishContent(savedContent.getId()); } catch (Exception e) {
                            log.warn("Could not auto-publish content {}: {}", savedContent.getId(), e.getMessage());
                        }
                    }
                }
            } catch (Exception e) {
                log.error("Failed to clone sections/contents via Feign: {}", e.getMessage(), e);
            }
        }

        // 5. Clone assignments (tasks) via Feign
        boolean cloneAssignments = dto.getCloneAssignments() == null || Boolean.TRUE.equals(dto.getCloneAssignments());
        if (cloneAssignments) {
            try {
                List<TaskCloneDTO> tasks = assignmentServiceClient.getTasksByCourse(source.getId(), false);
                for (TaskCloneDTO origTask : tasks) {
                    TaskCloneDTO cloneTask = TaskCloneDTO.builder()
                            .courseId(newCourseId)
                            .title(origTask.getTitle())
                            .description(origTask.getDescription())
                            .url(origTask.getUrl())
                            .filePath(origTask.getFilePath())
                            .totalMarks(origTask.getTotalMarks())
                            .xp(origTask.getXp())
                            .dueDate(origTask.getDueDate())
                            .published(publish && origTask.isPublished())
                            .build();
                    try {
                        assignmentServiceClient.cloneTask(cloneTask);
                    } catch (Exception taskEx) {
                        log.warn("Failed to clone task '{}': {}", origTask.getTitle(), taskEx.getMessage());
                    }
                }
            } catch (Exception e) {
                log.error("Failed to clone assignments via Feign: {}", e.getMessage(), e);
            }
        }

        // 6. Clone reviews (forum-service) via Feign
        boolean cloneReviews = dto.getCloneReviews() == null || Boolean.TRUE.equals(dto.getCloneReviews());
        if (cloneReviews) {
            try {
                forumServiceClient.cloneReviews(source.getId(), newCourseId);
                log.info("Successfully requested reviews clone for course {}", newCourseId);
            } catch (Exception e) {
                log.error("Failed to clone reviews via Feign to forum-service: {}", e.getMessage(), e);
            }
        }

        // 7. Clone FAQs (course-service)
        boolean cloneFaq = dto.getCloneFaq() == null || Boolean.TRUE.equals(dto.getCloneFaq());
        if (cloneFaq) {
            try {
                List<CourseFAQ> faqs = courseFAQRepository.findByCourseId(source.getId());
                for (CourseFAQ orig : faqs) {
                    CourseFAQ clone = CourseFAQ.builder()
                            .id(UUID.randomUUID().toString())
                            .courseId(newCourseId)
                            .question(orig.getQuestion())
                            .answer(orig.getAnswer())
                            .build();
                    courseFAQRepository.save(clone);
                }
                log.info("Cloned {} FAQs for course {}", faqs.size(), newCourseId);
            } catch (Exception e) {
                log.error("Failed to clone FAQs: {}", e.getMessage(), e);
            }
        }

        return mapToDTO(cloned);
    }

    // =========================================================================
    // COURSE STUDENTS
    // =========================================================================
    @Override
    public List<CourseStudentDTO> getCourseStudents(String courseId) {
        List<EnrollmentDTO> enrollments;
        try {
            enrollments = enrollmentServiceClient.getCourseEnrollments(courseId);
        } catch (Exception e) {
            log.error("Failed to fetch enrollments for course {} via Feign: {}", courseId, e.getMessage());
            return new ArrayList<>();
        }

        List<CourseStudentDTO> students = new ArrayList<>();
        for (EnrollmentDTO enrollment : enrollments) {
            if (enrollment.getUserId() == null) continue;
            try {
                UserResponseDTO user = userClient.getUserById(enrollment.getUserId());
                if (user == null) continue;
                students.add(CourseStudentDTO.builder()
                        .userId(user.getId())
                        .name(user.getName())
                        .email(user.getEmail())
                        .mobile(user.getMobile())
                        .learningMode(user.getLearningMode())
                        .enrollmentStatus(enrollment.getStatus())
                        .enrolledDate(enrollment.getDateEnrolled())
                        .build());
            } catch (Exception e) {
                log.warn("Failed to fetch user {} details: {}", enrollment.getUserId(), e.getMessage());
            }
        }
        return students;
    }

    @Override
    public void unenrollStudentFromCourse(Long userId, String courseId) {
        try {
            enrollmentServiceClient.dropEnrollment(userId, courseId);
            log.info("Unenrolled user {} from course {}", userId, courseId);
        } catch (Exception e) {
            log.error("Failed to unenroll user {} from course {}: {}", userId, courseId, e.getMessage());
            throw new RuntimeException("Failed to unenroll student: " + e.getMessage(), e);
        }
    }

    private int getWordCount(String text) {
        if (text == null || text.trim().isEmpty()) {
            return 0;
        }
        return text.trim().split("\\s+").length;
    }
}
