package com.chat.chat_backend.config;

import org.apache.kafka.clients.admin.NewTopic;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;

@Configuration
public class Topic {
    @Value("${kafka.topic.chat}")
    private String chatTopic;

    @Bean
    public NewTopic chatTopic() {
        return TopicBuilder.name(chatTopic)
                .partitions(1)
                .replicas(1)
                .build();
    }

}
