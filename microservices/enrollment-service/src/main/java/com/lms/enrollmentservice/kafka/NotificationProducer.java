//package com.lms.enrollmentservice.kafka;
//
//import org.springframework.kafka.core.KafkaTemplate;
//import org.springframework.stereotype.Service;
//
//@Service
//public class NotificationProducer {
//
//    private final KafkaTemplate<String, String> kafkaTemplate;
//
//    public NotificationProducer(KafkaTemplate<String, String> kafkaTemplate) {
//        this.kafkaTemplate = kafkaTemplate;
//    }
//
//    public void sendEnrollmentNotification(String message) {
//        kafkaTemplate.send("enrollment-topic", message);
//    }
//}

