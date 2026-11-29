package com.lms.paymentservice.controller;

import com.lms.paymentservice.exception.ResourceNotFoundException;
import com.lms.paymentservice.model.Payment;
import com.lms.paymentservice.repository.PaymentRepository;
import jakarta.servlet.http.HttpServletRequest;
import lombok.RequiredArgsConstructor;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.io.BufferedReader;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/payments")
@RequiredArgsConstructor
public class WebhookController {

    private final PaymentRepository paymentRepository;
    private final com.lms.paymentservice.repository.RazorpayConfigRepository razorpayConfigRepository;

    @Value("${razorpay.secret}")
    private String razorpaySecret;

    @PostMapping("/webhook")
    public ResponseEntity<String> handleWebhook(HttpServletRequest request,
                                                @RequestHeader("X-Razorpay-Signature") String signature) {

        try {
            // 1. Read raw request body
            StringBuilder body = new StringBuilder();
            BufferedReader reader = request.getReader();
            String line;
            while ((line = reader.readLine()) != null) {
                body.append(line);
            }

            String payload = body.toString();

            // 2. Parse payload first to get orderId
            JSONObject json = new JSONObject(payload);
            String event = json.getString("event");

            JSONObject entity = json.getJSONObject("payload").getJSONObject("payment").getJSONObject("entity");
            String orderId = entity.getString("order_id");
            String paymentId = entity.getString("id");
            String method = entity.getString("method");
            String status = entity.getString("status");

            // 3. Resolve organization webhook secret dynamically
            String secret = razorpaySecret;
            Payment payment = paymentRepository.findByRazorpayOrderId(orderId)
                    .orElseThrow(() -> new ResourceNotFoundException("Order not found"));

            if (payment.getOrganizationId() != null) {
                Optional<com.lms.paymentservice.model.RazorpayConfig> configOpt = razorpayConfigRepository.findById(payment.getOrganizationId());
                if (configOpt.isPresent() && configOpt.get().getWebhookSecret() != null && !configOpt.get().getWebhookSecret().isEmpty()) {
                    secret = configOpt.get().getWebhookSecret();
                }
            }

            // 4. Verify Razorpay signature
            if (!isValidSignature(payload, signature, secret)) {
                return ResponseEntity.status(400).body("Invalid signature");
            }

            if ("payment.failed".equals(event)) {
                payment.setStatus(status);
                payment.setRazorpayPaymentId(paymentId);
                payment.setPaymentMethod(method.toUpperCase());
                paymentRepository.save(payment);
            }

            if ("payment.captured".equals(event)) {
                payment.setRazorpayPaymentId(paymentId);
                payment.setStatus(status);
                payment.setPaymentMethod(method.toUpperCase());
                paymentRepository.save(payment);
            }

            return ResponseEntity.ok("Webhook processed");

        } catch (Exception e) {
            return ResponseEntity.status(500).body("Error: " + e.getMessage());
        }
    }

    private boolean isValidSignature(String payload, String razorpaySignature, String secretKey) throws Exception {
        Mac sha256Hmac = Mac.getInstance("HmacSHA256");
        SecretKeySpec secret = new SecretKeySpec(secretKey.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
        sha256Hmac.init(secret);
        byte[] hash = sha256Hmac.doFinal(payload.getBytes());
        String generatedSignature = org.apache.commons.codec.binary.Hex.encodeHexString(hash);
        return generatedSignature.equalsIgnoreCase(razorpaySignature);
    }

}

