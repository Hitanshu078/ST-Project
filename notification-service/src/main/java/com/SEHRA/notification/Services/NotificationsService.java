package com.SEHRA.notification.Services;

import com.SEHRA.notification.DTO.NotificationRequestDTO;
import com.SEHRA.notification.DTO.NotificationResponseDTO;
import com.SEHRA.notification.Entities.Notification;
import com.SEHRA.notification.Repositories.NotificationRepository;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class NotificationsService {

    private final NotificationRepository notificationRepo;

    public NotificationsService(NotificationRepository notificationRepo) {
        this.notificationRepo = notificationRepo;
    }

    public NotificationResponseDTO createNotification(UUID userId, String title, String message) {

        Notification notification = Notification.builder()
                .userId(userId)
                .title(title)
                .message(message)
                .build();
        notificationRepo.save(notification);

        return mapToResponseDTO(notification);

    }

    public List<NotificationResponseDTO> getUserNotifications(UUID userId) {
        return notificationRepo.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::mapToResponseDTO)
                .collect(Collectors.toList());
    }

    public boolean markAsRead(UUID id, UUID userId) {
        return notificationRepo.findById(id).map(notification -> {
            if (!notification.getUserId().equals(userId)) {
                return false;
            }
            notification.setRead(true);
            notificationRepo.save(notification);
            return true;
        }).orElse(false);
    }

    private NotificationResponseDTO mapToResponseDTO(Notification notification) {

        return NotificationResponseDTO.builder()
                .id(notification.getId())
                .userId(notification.getUserId())
                .title(notification.getTitle())
                .message(notification.getMessage())
                .isRead(notification.isRead())
                .createdAt(notification.getCreatedAt())
                .build();
    }

}
