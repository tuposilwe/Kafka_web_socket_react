package com.chat.chat_backend.model;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ChatMessage {
    private String id;
    private String sender;
    private String content;
    private MessageType type;
    private String timestamp;
    private String roomId;

    public enum MessageType {
        CHAT, JOIN, LEAVE
    }

    public static ChatMessage createJoinMessage(String sender, String roomId) {
        return new ChatMessage(
                null,
                sender,
                sender + " has joined the chat",
                MessageType.JOIN,
                getCurrentTimestamp(),
                roomId
        );
    }

    public static ChatMessage createLeaveMessage(String sender, String roomId) {
        return new ChatMessage(
                null,
                sender,
                sender + " has left the chat",
                MessageType.LEAVE,
                getCurrentTimestamp(),
                roomId
        );
    }

    private static String getCurrentTimestamp() {
        return LocalDateTime.now().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME);
    }
}