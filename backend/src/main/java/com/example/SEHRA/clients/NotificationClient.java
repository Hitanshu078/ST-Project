package com.example.SEHRA.clients;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import com.example.SEHRA.dto.Notification.NotificationRequestDTO;
import com.example.SEHRA.dto.Notification.NotificationStatusDTO;

@Service
@Slf4j
@RequiredArgsConstructor
public class NotificationClient {

    private final RestTemplate restTemplate;

    @Value("${notification.service.url:http://localhost:8083/api/notifications}")
    private String notificationServiceUrl;

    @Value("${internal.api.key}")
    private String internalApiKey;

    public NotificationStatusDTO sendNotification(NotificationRequestDTO request) {
        try {
            org.springframework.http.HttpHeaders headers = new org.springframework.http.HttpHeaders();
            headers.set("X-Internal-App-ID", internalApiKey);
            org.springframework.http.HttpEntity<NotificationRequestDTO> entity = new org.springframework.http.HttpEntity<>(request, headers);

            restTemplate.postForEntity(notificationServiceUrl, entity, Void.class);
            log.info("Successfully sent notification to: {}", notificationServiceUrl);
            return NotificationStatusDTO.builder()
                    .success(true)
                    .message("Notification sent successfully")
                    .build();
        } catch (Exception e) {
            log.error("Failed to send notification to {}. Error: {}", notificationServiceUrl, e.getMessage());
            return NotificationStatusDTO.builder()
                    .success(false)
                    .message("External service error: " + e.getMessage())
                    .build();
        }
    }
}
