package com.lms.paymentservice.service;

import com.lms.paymentservice.dto.PaymentRequest;
import com.lms.paymentservice.dto.PaymentVerificationRequest;
import com.lms.paymentservice.dto.PaymentDetailResponse;
import com.lms.paymentservice.model.Payment;
import java.util.List;

import com.lms.paymentservice.model.Payment;
import java.util.List;

public interface PaymentService {

    String createOrder(PaymentRequest request);

    String verifyPayment(PaymentVerificationRequest request) throws Exception;

    String verifyCoursePayment(Long userId, String courseId);

    String verifyExamPayment(Long userId, Long examId);

    void verifyPendingPayments();

    Boolean isPaymentDone(Long userId, Long examId);

    String getOrderDetails(String orderId);

    String retryPayment(String orderId, int maxAttempts, long delayMillis);

    String refreshOrderAndReturnStatus(String orderId);

    List<PaymentDetailResponse> getAllPayments(String role, String orgId);

    Payment createManualPayment(PaymentRequest request, String orgId);

    Payment updatePaymentStatus(Long paymentId, String status);

    void deletePayment(Long paymentId);
    Payment getLatestCapturedPayment(Long userId, String courseId);
}
