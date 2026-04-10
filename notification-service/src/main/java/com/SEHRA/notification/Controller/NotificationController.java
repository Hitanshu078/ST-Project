package com.SEHRA.notification.Controller;

import com.SEHRA.notification.DTO.NotificationRequestDTO;
import com.SEHRA.notification.DTO.NotificationResponseDTO;

import com.SEHRA.notification.Services.EmailService;
import com.SEHRA.notification.Services.InAppNotificationService;
import com.SEHRA.notification.Services.NotificationsService;

import com.SEHRA.notification.constants.apiEndPoints.NotificationEndpoint;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping(NotificationEndpoint.BASE_URL)
@RequiredArgsConstructor
public class NotificationController {

    private final InAppNotificationService inAppNotificationService;

    private final NotificationsService notificationsService;

    @PostMapping
    public ResponseEntity<String> createNotification(@RequestBody NotificationRequestDTO request) {
        return ResponseEntity.ok(
                notificationsService.notifyUser(request));

    }

    @GetMapping(NotificationEndpoint.GET_USER_NOTIFICATIONS)
    public ResponseEntity<List<NotificationResponseDTO>> getUserNotifications(@PathVariable UUID userId) {
        UUID authenticatedUserId = getAuthenticatedUserId();

        if (!authenticatedUserId.equals(userId)) {
            return ResponseEntity.status(403).build(); // Forbidden
        }

        return ResponseEntity.ok(inAppNotificationService.getUserNotifications(userId));
    }

    @PatchMapping(NotificationEndpoint.MARK_AS_READ)
    public ResponseEntity<Void> markAsRead(@PathVariable UUID id) {
        UUID authenticatedUserId = getAuthenticatedUserId();
        boolean success = inAppNotificationService.markAsRead(id, authenticatedUserId);

        if (!success) {
            return ResponseEntity.status(403).build();
        }

        return ResponseEntity.noContent().build();
    }

    private UUID getAuthenticatedUserId() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        if (auth != null && auth.getPrincipal() instanceof UUID) {
            return (UUID) auth.getPrincipal();
        }
        throw new RuntimeException("Unauthorized");
    }
}
