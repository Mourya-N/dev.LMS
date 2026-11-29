package com.lms.paymentservice.service;

import com.lms.paymentservice.client.CourseClient;
import com.lms.paymentservice.client.UserClient;
import com.lms.paymentservice.dto.*;
import com.lms.paymentservice.exception.ResourceNotFoundException;
import com.lms.paymentservice.kafka.NotificationProducer;
import com.lms.paymentservice.model.Payment;
import com.lms.paymentservice.repository.PaymentRepository;
import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.apache.commons.codec.binary.Hex;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

import com.lms.paymentservice.repository.RazorpayConfigRepository;
import com.lms.paymentservice.model.RazorpayConfig;

@Service
@RequiredArgsConstructor
@Slf4j
public class PaymentServiceImpl implements PaymentService {

    private final PaymentRepository paymentRepository;
    private final RazorpayConfigRepository razorpayConfigRepository;
    private final UserClient userClient;
    private final CourseClient courseClient;

    @Autowired
    private NotificationProducer notificationProducer;


    @Value("${razorpay.key}")
    private String razorpayKey;

    @Value("${razorpay.secret}")
    private String razorpaySecret;

    @Override
    public String createOrder(PaymentRequest request) {
        if (request.getCourseId() != null) {
            return createCourseOrder(request);
        } else if (request.getExamId() != null) {
            return createExamOrder(request);
        } else {
            throw new ResourceNotFoundException("Either courseId or examId must be provided");
        }
    }

    private String createCourseOrder(PaymentRequest request) {
        try {
            RazorpayClient razorpayClient = getRazorpayClient(request.getOrganizationId());

            JSONObject orderRequest = new JSONObject();
            orderRequest.put("amount", (int) (request.getAmount() * 100));
            orderRequest.put("currency", "INR");
            orderRequest.put("receipt", "rcpt_" + System.currentTimeMillis());

            Order order = razorpayClient.orders.create(orderRequest);

            Payment payment = Payment.builder()
                    .userId(request.getUserId())
                    .courseId(request.getCourseId())
                    .razorpayOrderId(order.get("id"))
                    .amount(request.getAmount())
                    .status("CREATED")
                    .organizationId(request.getOrganizationId())
                    .createdAt(LocalDateTime.now())
                    .build();

            paymentRepository.save(payment);

            return order.toString();
        } catch (Exception ex) {
            throw new ResourceNotFoundException("Failed to create Razorpay order for course enrollment: " + ex.getMessage());
        }
    }

    private String createExamOrder(PaymentRequest request) {
        try {
            RazorpayClient razorpayClient = getRazorpayClient(request.getOrganizationId());

            JSONObject orderRequest = new JSONObject();
            orderRequest.put("amount", (int) (request.getAmount() * 100));
            orderRequest.put("currency", "INR");
            orderRequest.put("receipt", "rcpt_" + System.currentTimeMillis());

            Order order = razorpayClient.orders.create(orderRequest);

            Payment payment = Payment.builder()
                    .userId(request.getUserId())
                    .examId(request.getExamId())
                    .razorpayOrderId(order.get("id"))
                    .amount(request.getAmount())
                    .status("CREATED")
                    .organizationId(request.getOrganizationId())
                    .createdAt(LocalDateTime.now())
                    .build();

            paymentRepository.save(payment);

            return order.toString();
        } catch (Exception ex) {
            throw new ResourceNotFoundException("Failed to create Razorpay order for exam: " + ex.getMessage());
        }
    }

    @Override
    public String verifyPayment(PaymentVerificationRequest request) throws Exception {
        Payment tx = paymentRepository.findByRazorpayOrderId(request.getRazorpayOrderId())
                .orElseThrow(() -> new ResourceNotFoundException("Transaction not found"));

        String secret = razorpaySecret;
        if (tx.getOrganizationId() != null) {
            Optional<RazorpayConfig> configOpt = razorpayConfigRepository.findById(tx.getOrganizationId());
            if (configOpt.isPresent() && configOpt.get().getSecretKey() != null && !configOpt.get().getSecretKey().isEmpty()) {
                secret = configOpt.get().getSecretKey();
            }
        }

        String payload = request.getRazorpayOrderId() + "|" + request.getRazorpayPaymentId();

        Mac sha256Hmac = Mac.getInstance("HmacSHA256");
        SecretKeySpec secretKey = new SecretKeySpec(secret.getBytes(), "HmacSHA256");
        sha256Hmac.init(secretKey);
        byte[] hashBytes = sha256Hmac.doFinal(payload.getBytes());
        String hash = Hex.encodeHexString(hashBytes);

        log.info("Hash value is: {}", hash);

        if (hash.equalsIgnoreCase(request.getRazorpaySignature())) {
            tx.setStatus("PAID");
            tx.setRazorpayPaymentId(request.getRazorpayPaymentId());
            tx.setPaymentMethod("CARD");
            paymentRepository.save(tx);

            return "Payment verified successfully.";
        } else {
            return "Invalid payment signature.";
        }
    }

    @Override
    public String verifyCoursePayment(Long userId, String courseId) {
        try {
            List<Payment> payments = paymentRepository.findByUserIdAndCourseId(userId, courseId);

            boolean isPaid = payments.stream().anyMatch(payment -> 
                "captured".equalsIgnoreCase(payment.getStatus()) || 
                "PAID".equalsIgnoreCase(payment.getStatus())
            );

            if (isPaid) {
                log.info("✅ Payment done for userId {} with courseId {}", userId, courseId);
                return "captured";
            } else {
                log.info("❌ Payment failed or not done for userId {} with courseId {}", userId, courseId);
                return "failed";
            }
        } catch (Exception ex) {
            log.error("Internal server error during course payment verification", ex);
            throw new ResourceNotFoundException("Data not present: " + ex.getMessage());
        }
    }

    @Override
    public String verifyExamPayment(Long userId, Long examId) {
        Optional<Payment> payment = paymentRepository.findByUserIdAndExamId(userId, examId);

        if (payment.isPresent()) {
            if (payment.get().getStatus().equalsIgnoreCase("captured")) {
                log.info("✅ Payment done for userId {} with examId {}", userId, examId);
                return "captured";
            } else {
                log.info("❌ Payment failed for userId {} with examId {}", userId, examId);
                return "failed";
            }
        } else {
            log.error("Payment not done");
            throw new ResourceNotFoundException("Payment not found for this examId: " + examId);
        }
    }

    @Override
    @Scheduled(fixedDelay = 300000) // Every 5 minutes
    public void verifyPendingPayments() {
        List<Payment> pendingPayments = paymentRepository.findByStatus("CREATED");
        log.info("🔄 Found {} pending payments to verify", pendingPayments.size());

        try {
            log.info("Scheduler started...");

            for (Payment payment : pendingPayments) {
                try {
                    RazorpayClient razorpay = getRazorpayClient(payment.getOrganizationId());
                    String orderId = payment.getRazorpayOrderId();

                    List<com.razorpay.Payment> razorPayments = razorpay.orders.fetchPayments(orderId);

                    for (com.razorpay.Payment p : razorPayments) {
                        String status = p.get("status");
                        log.info("Razorpay payment status is: {}", status);

                        if ("captured".equalsIgnoreCase(status)) {
                            payment.setStatus(status);
                            payment.setRazorpayPaymentId(p.get("id"));
                            payment.setPaymentMethod(p.get("method"));
                            paymentRepository.save(payment);
                            log.info("✅ Synced successful payment for order: {}", orderId);
                            break;
                        } else if ("failed".equalsIgnoreCase(status)) {
                            payment.setStatus(status);
                            payment.setPaymentMethod(p.get("method"));
                            payment.setRazorpayPaymentId(p.get("id"));
                            paymentRepository.save(payment);
                            log.info("❌ Synced failed payment for order: {}", orderId);
                        }
                    }
                } catch (Exception ex) {
                    log.error("Failed to verify pending payment ID " + payment.getId(), ex);
                }
            }
            log.info("Scheduler ENDED...");
        } catch (Exception e) {
            log.error("Something went wrong in scheduler", e);
        }
    }

    @Override
    public Boolean isPaymentDone(Long userId, Long examId) {
        return paymentRepository.findByUserIdAndExamId(userId, examId)
                .map(payment -> "captured".equalsIgnoreCase(payment.getStatus()))
                .orElse(false);
    }

    @Override
    public String getOrderDetails(String orderId) {
        try {
            String orgId = paymentRepository.findByRazorpayOrderId(orderId)
                    .map(Payment::getOrganizationId)
                    .orElse(null);
            RazorpayClient razorpayClient = getRazorpayClient(orgId);
            Order order = razorpayClient.orders.fetch(orderId);
            return order.toString();
        } catch (Exception e) {
            throw new RuntimeException("Error fetching order details for ID: " + orderId, e);
        }
    }

    @Override
    public String retryPayment(String orderId, int maxAttempts, long delayMillis) {
        JSONObject orderDetails = null;
        int attempt = 0;

        while (attempt < maxAttempts) {
            attempt++;

            String response = getOrderDetails(orderId);
            orderDetails = new JSONObject(response);

            String status = orderDetails.getString("status");

            if ("paid".equalsIgnoreCase(status)) {
                orderDetails.put("attempts_made", attempt);
                orderDetails.put("message", "Payment successful");
                break;
            }

            if (attempt == maxAttempts) {
                orderDetails.put("attempts_made", attempt);
                orderDetails.put("message", "Payment failed after max retries");
                break;
            }

            try {
                Thread.sleep(delayMillis);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                throw new RuntimeException("Retry interrupted", e);
            }
        }

        return orderDetails.toString();
    }

    @Override
    public String refreshOrderAndReturnStatus(String orderId) {
        try {
            log.info("Entering refreshOrderAndReturnStatus for orderId: {}", orderId);
            String orgId = paymentRepository.findByRazorpayOrderId(orderId)
                    .map(Payment::getOrganizationId)
                    .orElse(null);
            RazorpayClient razorpay = getRazorpayClient(orgId);
            List<com.razorpay.Payment> rzpPays = razorpay.orders.fetchPayments(orderId);

            String finalStatus = "created";

            for (com.razorpay.Payment p : rzpPays) {
                String status = p.get("status");
                log.info("Status is: {}", status);

                Payment payment = paymentRepository.findByRazorpayOrderId(orderId)
                        .orElseThrow(() -> new ResourceNotFoundException("Payment not found"));

                if ("captured".equalsIgnoreCase(status)) {
                    finalStatus = "captured";
                    payment.setStatus("captured");
                    payment.setRazorpayPaymentId(p.get("id"));
                    payment.setPaymentMethod(p.get("method"));
                    paymentRepository.save(payment);
                    break;
                } else if ("failed".equalsIgnoreCase(status)) {
                    finalStatus = "failed";
                    payment.setStatus("failed");
                    payment.setRazorpayPaymentId(p.get("id"));
                    payment.setPaymentMethod(p.get("method"));
                    paymentRepository.save(payment);
                }
            }

            return finalStatus;
        } catch (Exception e) {
            throw new RuntimeException("Refresh failed", e);
        }
    }

    @Override
    public List<PaymentDetailResponse> getAllPayments(String role, String orgId) {
        log.info("Fetching all payments for role: {}, orgId: {}", role, orgId);
        List<Payment> payments = paymentRepository.findAll();
        List<PaymentDetailResponse> details = new ArrayList<>();

        for (Payment payment : payments) {
            String studentName = "N/A";
            String studentEmail = "N/A";
            String studentMobile = "N/A";
            String userOrgId = null;

            if (payment.getUserId() != null) {
                try {
                    UserResponse user = userClient.getUserById(payment.getUserId());
                    if (user != null) {
                        studentName = user.getName();
                        studentEmail = user.getEmail();
                        studentMobile = user.getMobile();
                        userOrgId = user.getOrganizationId();
                    }
                } catch (Exception e) {
                    log.error("Failed to fetch user details for userId: {} - {}", payment.getUserId(), e.getMessage());
                }
            }

            String courseTitle = "N/A";
            String courseOrgId = null;

            if (payment.getCourseId() != null) {
                try {
                    CourseResponse course = courseClient.getCourseById(payment.getCourseId());
                    if (course != null) {
                        courseTitle = course.getTitle();
                        courseOrgId = course.getOrganizationId();
                    }
                } catch (Exception e) {
                    log.error("Failed to fetch course details for courseId: {} - {}", payment.getCourseId(), e.getMessage());
                }
            }

            // Filtering based on role and organizationId
            if ("ORG_ADMIN".equalsIgnoreCase(role)) {
                // If it is ORG_ADMIN, only show payments belonging to their organization
                boolean isMatch = (orgId != null) && 
                    ((payment.getOrganizationId() != null && orgId.equalsIgnoreCase(payment.getOrganizationId())) ||
                     (userOrgId != null && orgId.equalsIgnoreCase(userOrgId)) || 
                     (courseOrgId != null && orgId.equalsIgnoreCase(courseOrgId)));
                if (!isMatch) {
                    continue; // Skip this record
                }
            }

            details.add(PaymentDetailResponse.builder()
                    .id(payment.getId())
                    .razorpayOrderId(payment.getRazorpayOrderId())
                    .razorpayPaymentId(payment.getRazorpayPaymentId())
                    .userId(payment.getUserId())
                    .courseId(payment.getCourseId())
                    .amount(payment.getAmount())
                    .status(payment.getStatus())
                    .paymentMethod(payment.getPaymentMethod())
                    .examId(payment.getExamId())
                    .createdAt(payment.getCreatedAt())
                    .studentName(studentName)
                    .studentEmail(studentEmail)
                    .studentMobile(studentMobile)
                    .courseTitle(courseTitle)
                    .build());
        }

        // Sort by createdAt descending
        details.sort((a, b) -> {
            if (a.getCreatedAt() == null && b.getCreatedAt() == null) return 0;
            if (a.getCreatedAt() == null) return 1;
            if (b.getCreatedAt() == null) return -1;
            return b.getCreatedAt().compareTo(a.getCreatedAt());
        });

        return details;
    }

    @Override
    public Payment createManualPayment(PaymentRequest request, String orgId) {
        log.info("Creating manual payment for userId: {}, courseId: {}, examId: {}, amount: {}", 
                request.getUserId(), request.getCourseId(), request.getExamId(), request.getAmount());
        
        Payment payment = Payment.builder()
                .userId(request.getUserId())
                .courseId(request.getCourseId())
                .examId(request.getExamId())
                .amount(request.getAmount())
                .status("captured") // manual payments are marked as captured (completed)
                .paymentMethod(request.getPaymentMethod() != null ? request.getPaymentMethod() : "MANUAL")
                .organizationId(orgId)
                .razorpayOrderId("manual_" + System.currentTimeMillis() + "_" + java.util.UUID.randomUUID().toString().substring(0, 8))
                .razorpayPaymentId("manual_pay_" + System.currentTimeMillis())
                .createdAt(LocalDateTime.now())
                .build();
        
        return paymentRepository.save(payment);
    }

    @Override
    public Payment updatePaymentStatus(Long paymentId, String status) {
        log.info("Updating status for paymentId: {} to {}", paymentId, status);
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found for ID: " + paymentId));
        payment.setStatus(status);
        return paymentRepository.save(payment);
    }

    @Override
    public void deletePayment(Long paymentId) {
        log.info("Deleting paymentId: {}", paymentId);
        Payment payment = paymentRepository.findById(paymentId)
                .orElseThrow(() -> new ResourceNotFoundException("Payment not found for ID: " + paymentId));
        paymentRepository.delete(payment);
    }

    private RazorpayClient getRazorpayClient(String orgId) throws Exception {
        if (orgId != null) {
            Optional<RazorpayConfig> configOpt = razorpayConfigRepository.findById(orgId);
            if (configOpt.isPresent()) {
                RazorpayConfig config = configOpt.get();
                if (config.getKeyId() != null && !config.getKeyId().isEmpty() &&
                    config.getSecretKey() != null && !config.getSecretKey().isEmpty()) {
                    return new RazorpayClient(config.getKeyId(), config.getSecretKey());
                }
            }
        }
        return new RazorpayClient(razorpayKey, razorpaySecret);
    }
    @Override
    public Payment getLatestCapturedPayment(Long userId, String courseId) {
        log.info("Fetching latest captured/PAID payment for userId {} and courseId {}", userId, courseId);
        List<Payment> payments = paymentRepository.findByUserIdAndCourseId(userId, courseId);
        return payments.stream()
                .filter(p -> "captured".equalsIgnoreCase(p.getStatus()) || "PAID".equalsIgnoreCase(p.getStatus()))
                .findFirst()
                .orElse(null);
    }
}