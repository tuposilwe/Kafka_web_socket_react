package com.chat.chat_backend.controller;

import com.chat.chat_backend.model.ChatMessage;
import com.chat.chat_backend.service.KafkaProducerService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.messaging.simp.SimpMessageHeaderAccessor;
import org.springframework.stereotype.Controller;

import java.util.UUID;

@Slf4j
@Controller
@RequiredArgsConstructor
public class ChatController {

    private final KafkaProducerService kafkaProducerService;

    @MessageMapping("/chat.send")
    public void sendMessage(@Payload ChatMessage message) {
        log.info("Received message from client: {}", message);

        // Set message ID if not present
        if (message.getId() == null) {
            message.setId(UUID.randomUUID().toString());
        }

        // Send to Kafka for processing
        kafkaProducerService.sendMessage(message);
    }

    @MessageMapping("/chat.join")
    public void joinRoom(@Payload ChatMessage message,
                         SimpMessageHeaderAccessor headerAccessor) {
        log.info("User joining: {} in room: {}", message.getSender(), message.getRoomId());

        // Add user to session attributes
        headerAccessor.getSessionAttributes().put("username", message.getSender());
        headerAccessor.getSessionAttributes().put("roomId", message.getRoomId());

        // Create join message
        ChatMessage joinMessage = ChatMessage.createJoinMessage(message.getSender(), message.getRoomId());
        joinMessage.setId(UUID.randomUUID().toString());

        // Send join notification via Kafka
        kafkaProducerService.sendMessage(joinMessage);
    }

    @MessageMapping("/chat.leave")
    public void leaveRoom(@Payload ChatMessage message) {
        log.info("User leaving: {} from room: {}", message.getSender(), message.getRoomId());

        // Create leave message
        ChatMessage leaveMessage = ChatMessage.createLeaveMessage(message.getSender(), message.getRoomId());
        leaveMessage.setId(UUID.randomUUID().toString());

        // Send leave notification via Kafka
        kafkaProducerService.sendMessage(leaveMessage);
    }
}