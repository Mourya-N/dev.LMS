package com.lms.notification.config;

import lombok.extern.slf4j.Slf4j;
import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.listener.DeadLetterPublishingRecoverer;
import org.springframework.kafka.listener.DefaultErrorHandler;
import org.springframework.util.backoff.FixedBackOff;

@Configuration
@Slf4j
public class KafkaConsumerConfig {

    @Bean
    public DefaultErrorHandler errorHandler(KafkaTemplate<Object, Object> template) {
        log.info("Initializing Kafka Consumer DefaultErrorHandler with DLQ recoverer");
        // Dead Letter Queue recoverer: publishes failed events to originalTopic.DLQ
        DeadLetterPublishingRecoverer recoverer = new DeadLetterPublishingRecoverer(template);
        
        // Retry policy: 3 attempts max (1 initial + 2 retries), waiting 2 seconds between retries
        FixedBackOff backOff = new FixedBackOff(2000L, 2L);
        
        DefaultErrorHandler errorHandler = new DefaultErrorHandler(recoverer, backOff);
        errorHandler.setCommitRecovered(true); // Commit offset after recovery so consumer group moves forward
        return errorHandler;
    }

    // Register DLQ Topics
    @Bean
    public NewTopic assignmentEventsDlt() {
        return TopicBuilder.name("assignment-events.DLQ").partitions(1).replicas(1).build();
    }

    @Bean
    public NewTopic taskEventsDlt() {
        return TopicBuilder.name("task-events.DLQ").partitions(1).replicas(1).build();
    }

    @Bean
    public NewTopic quizEventsDlt() {
        return TopicBuilder.name("quiz-events.DLQ").partitions(1).replicas(1).build();
    }

    @Bean
    public NewTopic examEventsDlt() {
        return TopicBuilder.name("exam-events.DLQ").partitions(1).replicas(1).build();
    }

    @Bean
    public NewTopic courseEventsDlt() {
        return TopicBuilder.name("course-events.DLQ").partitions(1).replicas(1).build();
    }

    @Bean
    public NewTopic liveClassEventsDlt() {
        return TopicBuilder.name("liveclass-events.DLQ").partitions(1).replicas(1).build();
    }

    @Bean
    public NewTopic communityEventsDlt() {
        return TopicBuilder.name("community-events.DLQ").partitions(1).replicas(1).build();
    }

    @Bean
    public NewTopic certificateEventsDlt() {
        return TopicBuilder.name("certificate-events.DLQ").partitions(1).replicas(1).build();
    }
}
