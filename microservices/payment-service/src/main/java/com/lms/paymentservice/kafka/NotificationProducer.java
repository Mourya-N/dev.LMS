package com.lms.paymentservice.kafka;

import com.lms.paymentservice.dto.PaymentEvent;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class NotificationProducer {
    private final KafkaTemplate<String, Object> kafkaTemplate;

        public void sendPaymentSuccessEvent(PaymentEvent event) {
            kafkaTemplate.send("payment_success", event);
            log.info("📤 Sent Payment Success Event: {}", event);
        }


    public void sendPaymentFailureEvent(PaymentEvent event) {
        kafkaTemplate.send("payment_failure", event);
        log.info("📤 Sent Payment failed Event: {}", event);
    }
}

