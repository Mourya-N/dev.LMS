package com.lms.courseservice.service;

import com.lms.courseservice.dto.BulkFAQUploadResponseDTO;
import com.lms.courseservice.dto.CourseFAQRequestDTO;
import com.lms.courseservice.dto.CourseFAQResponseDTO;
import com.lms.courseservice.model.CourseFAQ;
import com.lms.courseservice.repository.CourseFAQRepository;
import jakarta.persistence.EntityNotFoundException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.poi.ss.usermodel.Cell;
import org.apache.poi.ss.usermodel.CellType;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.ss.usermodel.Workbook;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class CourseFAQServiceImpl implements CourseFAQService {

    private final CourseFAQRepository faqRepository;

    @Override
    public CourseFAQResponseDTO createFAQ(CourseFAQRequestDTO request) {
        CourseFAQ faq = CourseFAQ.builder()
                .id(UUID.randomUUID().toString())
                .courseId(request.getCourseId())
                .question(request.getQuestion())
                .answer(request.getAnswer())
                .build();
        return mapToDTO(faqRepository.save(faq));
    }

    @Override
    public List<CourseFAQResponseDTO> getFAQsByCourseId(String courseId) {
        return faqRepository.findByCourseId(courseId).stream()
                .map(this::mapToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public CourseFAQResponseDTO updateFAQ(String faqId, CourseFAQRequestDTO request) {
        CourseFAQ faq = faqRepository.findById(faqId)
                .orElseThrow(() -> new EntityNotFoundException("FAQ not found"));

        faq.setQuestion(request.getQuestion());
        faq.setAnswer(request.getAnswer());
        return mapToDTO(faqRepository.save(faq));
    }

    @Override
    public void deleteFAQ(String faqId) {
        CourseFAQ faq = faqRepository.findById(faqId)
                .orElseThrow(() -> new EntityNotFoundException("FAQ not found"));
        faqRepository.delete(faq);
    }

    @Override
    public BulkFAQUploadResponseDTO bulkUploadFAQs(String courseId, MultipartFile file) {
        if (file.isEmpty()) {
            throw new IllegalArgumentException("Uploaded file is empty");
        }
        if (!isExcelFile(file)) {
            throw new IllegalArgumentException("Only .xlsx files are supported");
        }

        List<CourseFAQ> toSave = new ArrayList<>();
        List<String> errors = new ArrayList<>();

        try {
            Workbook workbook = new XSSFWorkbook(file.getInputStream());
            Sheet sheet = workbook.getSheetAt(0);

            // Validate headers on row index 1 (row 2 in Excel)
            Row headerRow = sheet.getRow(1);
            if (headerRow == null || !isValidHeader(headerRow)) {
                workbook.close();
                throw new IllegalArgumentException(
                        "Invalid file format. Expected headers: 'question', 'answer' in row 2");
            }

            // Data starts at row index 2 (row 3 in Excel)
            for (int i = 2; i <= sheet.getLastRowNum(); i++) {
                Row row = sheet.getRow(i);
                if (row == null || isRowEmpty(row)) continue;

                String question = getCellValue(row.getCell(0));
                String answer   = getCellValue(row.getCell(1));

                if (question.isBlank() && answer.isBlank()) continue;

                if (question.isBlank()) {
                    errors.add("Row " + (i + 1) + ": question is missing");
                    continue;
                }
                if (answer.isBlank()) {
                    errors.add("Row " + (i + 1) + ": answer is missing");
                    continue;
                }

                toSave.add(CourseFAQ.builder()
                        .id(UUID.randomUUID().toString())
                        .courseId(courseId)
                        .question(question.trim())
                        .answer(answer.trim())
                        .build());
            }
            workbook.close();
        } catch (IOException e) {
            log.error("Failed to parse FAQ Excel file for course {}: {}", courseId, e.getMessage());
            throw new IllegalStateException("Failed to read Excel file: " + e.getMessage());
        }

        List<CourseFAQResponseDTO> saved = faqRepository.saveAll(toSave)
                .stream().map(this::mapToDTO).collect(Collectors.toList());

        log.info("Bulk FAQ upload for course {}: {} saved, {} errors", courseId, saved.size(), errors.size());

        return BulkFAQUploadResponseDTO.builder()
                .totalProcessed(toSave.size() + errors.size())
                .successCount(saved.size())
                .errorCount(errors.size())
                .errors(errors)
                .faqs(saved)
                .build();
    }

    // ── Helpers ──────────────────────────────────────────────────────────────

    private boolean isExcelFile(MultipartFile file) {
        String name = file.getOriginalFilename();
        return name != null && name.endsWith(".xlsx");
    }

    private boolean isValidHeader(Row headerRow) {
        String col0 = getCellValue(headerRow.getCell(0)).toLowerCase().trim();
        String col1 = getCellValue(headerRow.getCell(1)).toLowerCase().trim();
        return "question".equals(col0) && "answer".equals(col1);
    }

    private boolean isRowEmpty(Row row) {
        for (Cell cell : row) {
            if (cell != null && cell.getCellType() != CellType.BLANK
                    && !getCellValue(cell).isBlank()) {
                return false;
            }
        }
        return true;
    }

    private String getCellValue(Cell cell) {
        if (cell == null) return "";
        return switch (cell.getCellType()) {
            case STRING  -> cell.getStringCellValue();
            case NUMERIC -> String.valueOf((long) cell.getNumericCellValue());
            case BOOLEAN -> String.valueOf(cell.getBooleanCellValue());
            default      -> "";
        };
    }

    private CourseFAQResponseDTO mapToDTO(CourseFAQ faq) {
        return CourseFAQResponseDTO.builder()
                .id(faq.getId())
                .courseId(faq.getCourseId())
                .question(faq.getQuestion())
                .answer(faq.getAnswer())
                .createdAt(faq.getCreatedAt())
                .updatedAt(faq.getUpdatedAt())
                .build();
    }
}
