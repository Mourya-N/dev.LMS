package com.lms.certificateservice.controller;

import com.lowagie.text.*;
import com.lowagie.text.Font;
import com.lowagie.text.pdf.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

@Component
@Slf4j
public class CertificatePdfGenerator {

    public String createCertificate(String userName, String courseName, String collegeName, String certificateSampleUrl) {
        log.info("Generating a real premium PDF certificate for user={}, course={}", userName, courseName);
        File directory = new File("certificates");
        if (!directory.exists()) {
            directory.mkdirs();
        }
        String path = "certificates/" + userName.replaceAll("[^a-zA-Z0-9]", "_") + "_" + courseName.replaceAll("[^a-zA-Z0-9]", "_") + ".pdf";

        try {
            byte[] bytes = buildPdfBytes(userName, courseName, collegeName, certificateSampleUrl);
            try (FileOutputStream fos = new FileOutputStream(path)) {
                fos.write(bytes);
            }
            log.info("✅ Premium PDF certificate successfully saved at: {}", path);
        } catch (Exception e) {
            log.error("💥 PDF generation failed: {}", e.getMessage(), e);
            throw new RuntimeException("PDF generation failed: " + e.getMessage(), e);
        }

        return path;
    }

    public byte[] createCertificateBytes(String userName, String courseName, String collegeName, String certificateSampleUrl) {
        log.info("Generating in-memory PDF certificate for user={}, course={}", userName, courseName);
        try {
            return buildPdfBytes(userName, courseName, collegeName, certificateSampleUrl);
        } catch (Exception e) {
            log.error("💥 In-memory PDF generation failed: {}", e.getMessage(), e);
            throw new RuntimeException("PDF generation failed: " + e.getMessage(), e);
        }
    }

    private byte[] buildPdfBytes(String userName, String courseName, String collegeName, String certificateSampleUrl) throws Exception {
        ByteArrayOutputStream baos = new ByteArrayOutputStream();
        Document document = new Document(PageSize.A4.rotate(), 36, 36, 36, 36);
        PdfWriter writer = PdfWriter.getInstance(document, baos);
        document.open();

        boolean templateApplied = false;
        if (certificateSampleUrl != null && !certificateSampleUrl.isBlank()) {
            try {
                log.info("🖼️ Attempting to load certificate template background from URL: {}", certificateSampleUrl);
                Image bgImage = Image.getInstance(new java.net.URL(certificateSampleUrl));
                bgImage.setAbsolutePosition(0, 0);
                bgImage.scaleAbsolute(document.getPageSize().getWidth(), document.getPageSize().getHeight());
                document.add(bgImage);
                templateApplied = true;
                log.info("✅ Template background applied successfully");
            } catch (Exception imgEx) {
                log.error("⚠️ Failed to load template image from URL, falling back to default styling: {}", imgEx.getMessage());
            }
        }

        if (templateApplied) {
            PdfContentByte cb = writer.getDirectContent();
            BaseFont bfBold = BaseFont.createFont(BaseFont.HELVETICA_BOLD, BaseFont.CP1252, BaseFont.NOT_EMBEDDED);
            float pageWidth = document.getPageSize().getWidth();
            float pageHeight = document.getPageSize().getHeight();

            cb.beginText();
            cb.setFontAndSize(bfBold, 26);
            cb.setColorFill(new Color(30, 58, 138));
            float studentY = pageHeight - (pageHeight * 0.44f);
            cb.showTextAligned(PdfContentByte.ALIGN_CENTER, userName, pageWidth / 2f, studentY, 0);
            cb.endText();

            cb.beginText();
            cb.setFontAndSize(bfBold, 20);
            cb.setColorFill(new Color(31, 41, 55));
            float courseY = pageHeight - (pageHeight * 0.59f);
            cb.showTextAligned(PdfContentByte.ALIGN_CENTER, courseName, pageWidth / 2f, courseY, 0);
            cb.endText();

            String dateStr = LocalDate.now().format(DateTimeFormatter.ofPattern("MMMM d, yyyy"));
            cb.beginText();
            cb.setFontAndSize(bfBold, 11);
            cb.setColorFill(new Color(31, 41, 55));
            float dateX = pageWidth * 0.78f;
            float dateY = pageHeight * 0.18f;
            cb.showTextAligned(PdfContentByte.ALIGN_CENTER, dateStr, dateX, dateY, 0);
            cb.endText();

        } else {
            PdfContentByte canvas = writer.getDirectContent();
            canvas.setColorStroke(new Color(15, 23, 42));
            canvas.setLineWidth(5f);
            canvas.rectangle(20, 20, document.getPageSize().getWidth() - 40, document.getPageSize().getHeight() - 40);
            canvas.stroke();
            canvas.setColorStroke(new Color(2, 132, 199));
            canvas.setLineWidth(2f);
            canvas.rectangle(25, 25, document.getPageSize().getWidth() - 50, document.getPageSize().getHeight() - 50);
            canvas.stroke();

            Font titleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 34, new Color(15, 23, 42));
            Font subtitleFont = FontFactory.getFont(FontFactory.HELVETICA, 16, new Color(100, 116, 139));
            Font nameFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 28, new Color(2, 132, 199));
            Font textFont = FontFactory.getFont(FontFactory.HELVETICA, 14, new Color(51, 65, 85));
            Font courseFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 22, new Color(15, 23, 42));
            Font footerFont = FontFactory.getFont(FontFactory.HELVETICA_OBLIQUE, 11, new Color(148, 163, 184));

            Paragraph spacer = new Paragraph(" ");
            spacer.setSpacingAfter(20);

            Paragraph title = new Paragraph("CERTIFICATE OF COMPLETION", titleFont);
            title.setAlignment(Element.ALIGN_CENTER);
            title.setSpacingBefore(40);
            document.add(title);
            document.add(spacer);

            Paragraph subtitle = new Paragraph("PROUDLY PRESENTED TO", subtitleFont);
            subtitle.setAlignment(Element.ALIGN_CENTER);
            document.add(subtitle);
            document.add(spacer);

            Paragraph name = new Paragraph(userName, nameFont);
            name.setAlignment(Element.ALIGN_CENTER);
            name.setSpacingAfter(15);
            document.add(name);

            String details = "for successfully fulfilling all academic requirements and completing the specialized course";
            Paragraph text = new Paragraph(details, textFont);
            text.setAlignment(Element.ALIGN_CENTER);
            document.add(text);
            document.add(spacer);

            Paragraph course = new Paragraph(courseName, courseFont);
            course.setAlignment(Element.ALIGN_CENTER);
            course.setSpacingAfter(15);
            document.add(course);

            if (collegeName != null && !collegeName.isBlank()) {
                Paragraph college = new Paragraph("offered by " + collegeName, textFont);
                college.setAlignment(Element.ALIGN_CENTER);
                college.setSpacingAfter(15);
                document.add(college);
            }

            String dateStr = LocalDate.now().format(DateTimeFormatter.ofPattern("MMMM d, yyyy"));
            Paragraph date = new Paragraph("Date of Issue: " + dateStr, textFont);
            date.setAlignment(Element.ALIGN_CENTER);
            date.setSpacingBefore(20);
            document.add(date);

            Paragraph footer = new Paragraph("This is an electronically verified, official document issued by the Learning Management System.", footerFont);
            footer.setAlignment(Element.ALIGN_CENTER);
            footer.setSpacingBefore(30);
            document.add(footer);
        }

        document.close();
        return baos.toByteArray();
    }
}
