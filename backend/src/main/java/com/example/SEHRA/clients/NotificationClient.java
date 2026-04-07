package com.example.SEHRA.clients;

import com.example.SEHRA.dto.NotificationRequestDTO;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

@Service
@Slf4j
@RequiredArgsConstructor
public class NotificationClient {

    private final RestTemplate restTemplate;

    @Value("${notification.service.url:http://localhost:8083/api/notifications}")
    private String notificationServiceUrl;

    public void sendNotification(NotificationRequestDTO request) {
        try {
            restTemplate.postForEntity(notificationServiceUrl, request, Void.class);
            log.info("Notification sent successfully to user {}", request.getUserId());
        } catch (Exception e) {
            log.error("Failed to send notification to user {}: {}", request.getUserId(), e.getMessage());
        }
    }
}
