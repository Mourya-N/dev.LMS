package com.lms.resumebuilderservice.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.lms.resumebuilderservice.model.Resume;
import com.lowagie.text.*;
import com.lowagie.text.Font;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import com.lowagie.text.pdf.draw.LineSeparator;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class PdfGenerationService {

    private final ObjectMapper objectMapper;

    // Colors
    private static final Color PRIMARY = new Color(45, 55, 72);
    private static final Color ACCENT = new Color(157, 92, 255);
    private static final Color TEXT_GRAY = new Color(100, 100, 100);

    // Fonts
    private static final Font FONT_NAME = new Font(Font.HELVETICA, 22, Font.BOLD, PRIMARY);
    private static final Font FONT_SECTION_TITLE = new Font(Font.HELVETICA, 13, Font.BOLD, ACCENT);
    private static final Font FONT_SUBTITLE = new Font(Font.HELVETICA, 11, Font.BOLD, PRIMARY);
    private static final Font FONT_BODY = new Font(Font.HELVETICA, 10, Font.NORMAL, TEXT_GRAY);
    private static final Font FONT_SMALL = new Font(Font.HELVETICA, 9, Font.NORMAL, TEXT_GRAY);
    private static final Font FONT_CONTACT = new Font(Font.HELVETICA, 10, Font.NORMAL, PRIMARY);

    public byte[] generatePdf(Resume resume) {
        try (ByteArrayOutputStream baos = new ByteArrayOutputStream()) {
            Document doc = new Document(PageSize.A4, 40, 40, 40, 40);
            PdfWriter.getInstance(doc, baos);
            doc.open();

            // -- Personal Details Header --
            Map<String, Object> personal = parseJson(resume.getPersonalDetails());
            if (personal != null) {
                String fullName = getStr(personal, "fullName");
                if (!fullName.isBlank()) {
                    Paragraph namePara = new Paragraph(fullName, FONT_NAME);
                    namePara.setAlignment(Element.ALIGN_LEFT);
                    doc.add(namePara);
                }

                StringBuilder contactLine = new StringBuilder();
                appendIfPresent(contactLine, personal, "email");
                appendIfPresent(contactLine, personal, "phone");
                appendIfPresent(contactLine, personal, "location");
                if (!contactLine.isEmpty()) {
                    Paragraph contact = new Paragraph(contactLine.toString(), FONT_CONTACT);
                    contact.setSpacingBefore(4);
                    doc.add(contact);
                }

                StringBuilder links = new StringBuilder();
                appendIfPresent(links, personal, "linkedin");
                appendIfPresent(links, personal, "portfolio");
                if (!links.isEmpty()) {
                    Paragraph linksPara = new Paragraph(links.toString(), FONT_SMALL);
                    linksPara.setSpacingBefore(2);
                    doc.add(linksPara);
                }

                String summary = getStr(personal, "summary");
                if (!summary.isBlank()) {
                    doc.add(new Paragraph("\n"));
                    Paragraph summaryPara = new Paragraph(summary, FONT_BODY);
                    summaryPara.setSpacingBefore(4);
                    doc.add(summaryPara);
                }
            }

            addSeparator(doc);

            // -- Work Experience --
            List<Map<String, Object>> work = parseJsonArray(resume.getWorkExperience());
            if (work != null && !work.isEmpty()) {
                addSectionTitle(doc, "WORK EXPERIENCE");
                for (Map<String, Object> entry : work) {
                    String role = getStr(entry, "role");
                    String company = getStr(entry, "company");
                    String dates = getStr(entry, "startDate") + " — " + getStr(entry, "endDate");

                    PdfPTable table = new PdfPTable(2);
                    table.setWidthPercentage(100);
                    table.setWidths(new float[]{3, 1});

                    PdfPCell leftCell = new PdfPCell();
                    leftCell.setBorder(0);
                    leftCell.addElement(new Paragraph(role, FONT_SUBTITLE));
                    leftCell.addElement(new Paragraph(company, FONT_BODY));
                    table.addCell(leftCell);

                    PdfPCell rightCell = new PdfPCell(new Paragraph(dates, FONT_SMALL));
                    rightCell.setBorder(0);
                    rightCell.setHorizontalAlignment(Element.ALIGN_RIGHT);
                    table.addCell(rightCell);

                    doc.add(table);

                    String desc = getStr(entry, "description");
                    if (!desc.isBlank()) {
                        Paragraph descPara = new Paragraph(desc, FONT_BODY);
                        descPara.setSpacingBefore(2);
                        descPara.setSpacingAfter(8);
                        doc.add(descPara);
                    }
                }
                addSeparator(doc);
            }

            // -- Education --
            List<Map<String, Object>> edu = parseJsonArray(resume.getEducation());
            if (edu != null && !edu.isEmpty()) {
                addSectionTitle(doc, "EDUCATION");
                for (Map<String, Object> entry : edu) {
                    String degree = getStr(entry, "degree");
                    String institution = getStr(entry, "institution");
                    String dates = getStr(entry, "startDate") + " — " + getStr(entry, "endDate");
                    String gpa = getStr(entry, "gpa");

                    PdfPTable table = new PdfPTable(2);
                    table.setWidthPercentage(100);
                    table.setWidths(new float[]{3, 1});

                    PdfPCell leftCell = new PdfPCell();
                    leftCell.setBorder(0);
                    leftCell.addElement(new Paragraph(degree, FONT_SUBTITLE));
                    leftCell.addElement(new Paragraph(institution +
                            (gpa.isBlank() ? "" : " | GPA: " + gpa), FONT_BODY));
                    table.addCell(leftCell);

                    PdfPCell rightCell = new PdfPCell(new Paragraph(dates, FONT_SMALL));
                    rightCell.setBorder(0);
                    rightCell.setHorizontalAlignment(Element.ALIGN_RIGHT);
                    table.addCell(rightCell);

                    doc.add(table);
                    doc.add(new Paragraph(" "));
                }
                addSeparator(doc);
            }

            // -- Projects --
            List<Map<String, Object>> projects = parseJsonArray(resume.getProjects());
            if (projects != null && !projects.isEmpty()) {
                addSectionTitle(doc, "PROJECTS");
                for (Map<String, Object> entry : projects) {
                    String title = getStr(entry, "title");
                    String techStack = getStr(entry, "techStack");
                    String desc = getStr(entry, "description");
                    String link = getStr(entry, "link");

                    Paragraph titlePara = new Paragraph(title +
                            (techStack.isBlank() ? "" : " — " + techStack), FONT_SUBTITLE);
                    doc.add(titlePara);

                    if (!desc.isBlank()) {
                        Paragraph descPara = new Paragraph(desc, FONT_BODY);
                        descPara.setSpacingBefore(2);
                        doc.add(descPara);
                    }
                    if (!link.isBlank()) {
                        Paragraph linkPara = new Paragraph(link, FONT_SMALL);
                        linkPara.setSpacingBefore(1);
                        doc.add(linkPara);
                    }
                    doc.add(new Paragraph(" "));
                }
                addSeparator(doc);
            }

            // -- Skills --
            List<Map<String, Object>> skillsList = parseJsonArray(resume.getSkills());
            if (skillsList != null && !skillsList.isEmpty()) {
                addSectionTitle(doc, "SKILLS");
                StringBuilder sb = new StringBuilder();
                for (Map<String, Object> skill : skillsList) {
                    String name = getStr(skill, "name");
                    if (!name.isBlank()) {
                        if (!sb.isEmpty()) sb.append("  •  ");
                        sb.append(name);
                    }
                }
                if (!sb.isEmpty()) {
                    doc.add(new Paragraph(sb.toString(), FONT_BODY));
                }
                addSeparator(doc);
            }

            // -- Certifications --
            List<Map<String, Object>> certs = parseJsonArray(resume.getCertifications());
            if (certs != null && !certs.isEmpty()) {
                addSectionTitle(doc, "CERTIFICATIONS");
                for (Map<String, Object> cert : certs) {
                    String name = getStr(cert, "name");
                    String issuer = getStr(cert, "issuer");
                    String date = getStr(cert, "date");
                    Paragraph p = new Paragraph(name +
                            (issuer.isBlank() ? "" : " — " + issuer) +
                            (date.isBlank() ? "" : " (" + date + ")"), FONT_BODY);
                    doc.add(p);
                }
                addSeparator(doc);
            }

            // -- Languages --
            List<Map<String, Object>> langs = parseJsonArray(resume.getLanguages());
            if (langs != null && !langs.isEmpty()) {
                addSectionTitle(doc, "LANGUAGES");
                StringBuilder sb = new StringBuilder();
                for (Map<String, Object> lang : langs) {
                    String name = getStr(lang, "name");
                    String level = getStr(lang, "proficiency");
                    if (!name.isBlank()) {
                        if (!sb.isEmpty()) sb.append("  •  ");
                        sb.append(name);
                        if (!level.isBlank()) sb.append(" (").append(level).append(")");
                    }
                }
                if (!sb.isEmpty()) {
                    doc.add(new Paragraph(sb.toString(), FONT_BODY));
                }
            }

            doc.close();
            return baos.toByteArray();
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate PDF: " + e.getMessage(), e);
        }
    }

    // --- Helpers ---

    private void addSectionTitle(Document doc, String title) throws DocumentException {
        Paragraph p = new Paragraph(title, FONT_SECTION_TITLE);
        p.setSpacingBefore(10);
        p.setSpacingAfter(6);
        doc.add(p);
    }

    private void addSeparator(Document doc) throws DocumentException {
        LineSeparator line = new LineSeparator();
        line.setLineColor(new Color(220, 220, 220));
        line.setLineWidth(0.5f);
        doc.add(new Chunk(line));
    }

    private void appendIfPresent(StringBuilder sb, Map<String, Object> map, String key) {
        String val = getStr(map, key);
        if (!val.isBlank()) {
            if (!sb.isEmpty()) sb.append("  |  ");
            sb.append(val);
        }
    }

    private String getStr(Map<String, Object> map, String key) {
        Object val = map.get(key);
        return val != null ? val.toString().trim() : "";
    }

    private Map<String, Object> parseJson(String json) {
        if (json == null || json.isBlank()) return null;
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            return null;
        }
    }

    private List<Map<String, Object>> parseJsonArray(String json) {
        if (json == null || json.isBlank()) return null;
        try {
            return objectMapper.readValue(json, new TypeReference<>() {});
        } catch (Exception e) {
            return null;
        }
    }
}
