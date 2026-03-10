package com.chat.chat_backend.service;

import com.chat.chat_backend.model.ChatMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

@Slf4j
@Service
@RequiredArgsConstructor
public class KafkaConsumerService {

    private final SimpMessagingTemplate messagingTemplate;

    @KafkaListener(topics = "${kafka.topic.chat}", groupId = "${spring.kafka.consumer.group-id}")
    public void consumeMessage(ChatMessage message) {
        try {
            log.info("Consumed message from Kafka: {}", message);

            // Broadcast to WebSocket clients
            String destination = String.format("/topic/chat/%s", message.getRoomId());
            messagingTemplate.convertAndSend(destination, message);

            log.info("Message broadcasted to WebSocket destination: {}", destination);
        } catch (Exception e) {
            log.error("Error processing message from Kafka: {}", e.getMessage(), e);
        }
    }
}