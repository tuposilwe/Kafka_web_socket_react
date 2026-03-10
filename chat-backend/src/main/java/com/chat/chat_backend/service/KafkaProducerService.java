package com.chat.chat_backend.service;

import com.chat.chat_backend.model.ChatMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class KafkaProducerService {

    private final KafkaTemplate<String, ChatMessage> kafkaTemplate;

    @Value("${kafka.topic.chat}")
    private String chatTopic;

    public void sendMessage(ChatMessage message) {
        try {
            log.info("Sending message to Kafka topic: {}, message: {}", chatTopic, message);
            kafkaTemplate.send(chatTopic, message.getRoomId(), message);
        } catch (Exception e) {
            log.error("Error sending message to Kafka: {}", e.getMessage(), e);
            throw new RuntimeException("Failed to send message to Kafka", e);
        }
    }
}