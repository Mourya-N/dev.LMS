package com.lms.notification.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import jakarta.mail.internet.MimeMessage;
import java.util.Map;

@Service
@Slf4j
public class EmailService {

    private final AzureTokenService tokenService;
    private final JavaMailSender mailSender;

    @Value("${notification.email.provider:SMTP}")
    private String emailProvider;

    @Value("${spring.mail.username:}")
    private String smtpFromAddress;

    public EmailService(AzureTokenService tokenService, @Autowired(required = false) JavaMailSender mailSender) {
        this.tokenService = tokenService;
        this.mailSender = mailSender;
    }

    public boolean sendEmail(String to, String subject, String body) {
        log.info("📧 Sending email using provider: {}", emailProvider);
        if ("SMTP".equalsIgnoreCase(emailProvider)) {
            return sendSmtpEmail(to, subject, body);
        } else {
            return sendAzureEmail(to, subject, body);
        }
    }

    public boolean sendEmailWithAttachment(String to, String subject, String body, String attachmentFilename, byte[] attachmentBytes) {
        log.info("📧 Sending email with attachment using provider: {}", emailProvider);
        if ("SMTP".equalsIgnoreCase(emailProvider)) {
            if (mailSender == null) {
                log.error("❌ JavaMailSender is not initialized or bean is missing.");
                return false;
            }
            try {
                MimeMessage message = mailSender.createMimeMessage();
                MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
                
                helper.setTo(to);
                helper.setSubject(subject);
                helper.setText(body, true); // Send as HTML
                
                if (smtpFromAddress != null && !smtpFromAddress.isBlank()) {
                    helper.setFrom(smtpFromAddress);
                }

                if (attachmentBytes != null && attachmentFilename != null) {
                    helper.addAttachment(attachmentFilename, new org.springframework.core.io.ByteArrayResource(attachmentBytes));
                }
                
                mailSender.send(message);
                log.info("✅ SMTP email with attachment sent successfully to {}", to);
                return true;
            } catch (Exception e) {
                log.error("❌ Failed to send SMTP email with attachment to {}: {}", to, e.getMessage(), e);
                return false;
            }
        } else {
            return sendAzureEmail(to, subject, body);
        }
    }

    private boolean sendSmtpEmail(String to, String subject, String body) {
        if (mailSender == null) {
            log.error("❌ JavaMailSender is not initialized or bean is missing.");
            return false;
        }
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(body, true); // Send as HTML
            
            if (smtpFromAddress != null && !smtpFromAddress.isBlank()) {
                helper.setFrom(smtpFromAddress);
            }
            
            mailSender.send(message);
            log.info("✅ SMTP email sent successfully to {}", to);
            return true;
        } catch (Exception e) {
            log.error("❌ Failed to send SMTP email to {}: {}", to, e.getMessage(), e);
            return false;
        }
    }

    private boolean sendAzureEmail(String to, String subject, String body) {
        try {
            String token = tokenService.getAccessToken();
            String url = "https://graph.microsoft.com/v1.0/users/support@skyllx.com/sendMail";

            RestTemplate restTemplate = new RestTemplate();

            HttpHeaders headers = new HttpHeaders();
            headers.setBearerAuth(token);
            headers.setContentType(MediaType.APPLICATION_JSON);

            // Using Map to ensure proper JSON escaping by Jackson
            Map<String, Object> payload = new java.util.HashMap<>();
            Map<String, Object> message = new java.util.HashMap<>();

            message.put("subject", subject);

            Map<String, String> bodyMap = new java.util.HashMap<>();
            bodyMap.put("contentType", "html");
            bodyMap.put("content", body);
            message.put("body", bodyMap);

            Map<String, Object> recipient = new java.util.HashMap<>();
            Map<String, String> emailAddress = new java.util.HashMap<>();
            emailAddress.put("address", to);
            recipient.put("emailAddress", emailAddress);
            message.put("toRecipients", java.util.Collections.singletonList(recipient));

            payload.put("message", message);
            payload.put("saveToSentItems", "true");

            HttpEntity<Map<String, Object>> request = new HttpEntity<>(payload, headers);

            ResponseEntity<String> response = restTemplate.exchange(url, HttpMethod.POST, request, String.class);

            return response.getStatusCode().is2xxSuccessful();

        } catch (Exception e) {
            log.error("❌ Failed to send Azure email to {}: {}", to, e.getMessage());
            return false;
        }
    }
}
