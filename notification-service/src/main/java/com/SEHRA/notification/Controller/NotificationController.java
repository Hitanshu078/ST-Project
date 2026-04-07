package com.SEHRA.notification.Controller;

import com.SEHRA.notification.DTO.NotificationRequestDTO;
import com.SEHRA.notification.DTO.NotificationResponseDTO;
import com.SEHRA.notification.Services.NotificationsService;
import com.SEHRA.notification.constants.apiEndPoints.NotificationEndpoint;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping(NotificationEndpoint.BASE_URL)
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationsService notificationService;

    // 1. Create a notification (Internal API for Backend)
    @PostMapping
    public ResponseEntity<NotificationResponseDTO> createNotification(@RequestBody NotificationRequestDTO request) {
        System.out.println("Notification created successfully");
        return ResponseEntity.ok(
                notificationService.createNotification(request.getUserId(), request.getTitle(), request.getMessage()));

    }

    // 2. Get notifications for a user (For Frontend)
    @GetMapping(NotificationEndpoint.GET_USER_NOTIFICATIONS)
    public ResponseEntity<List<NotificationResponseDTO>> getUserNotifications(@PathVariable UUID userId) {
        return ResponseEntity.ok(notificationService.getUserNotifications(userId));
    }

    // 3. Mark notification as read (For Frontend)
    @PatchMapping(NotificationEndpoint.MARK_AS_READ)
    public ResponseEntity<Void> markAsRead(@PathVariable UUID id) {
        notificationService.markAsRead(id);
        return ResponseEntity.noContent().build();
    }
}
