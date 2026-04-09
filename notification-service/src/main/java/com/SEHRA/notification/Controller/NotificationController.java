package com.SEHRA.notification.Controller;

import com.SEHRA.notification.DTO.NotificationRequestDTO;
import com.SEHRA.notification.DTO.NotificationResponseDTO;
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

    private final NotificationsService notificationService;

    // 1. Create a notification (Internal API for Backend)
    @PostMapping
    public ResponseEntity<NotificationResponseDTO> createNotification(@RequestBody NotificationRequestDTO request) {
        return ResponseEntity.ok(
                notificationService.createNotification(request.getUserId(), request.getTitle(), request.getMessage()));

    }

    // 2. Get notifications for a user (For Frontend)
    @GetMapping(NotificationEndpoint.GET_USER_NOTIFICATIONS)
    public ResponseEntity<List<NotificationResponseDTO>> getUserNotifications(@PathVariable UUID userId) {
        // SECURITY: Verify the authenticated user matches the requested userId
        UUID authenticatedUserId = getAuthenticatedUserId();
        
        System.out.println("DEBUG: Fetching notifications for requested userId: " + userId);
        System.out.println("DEBUG: Authenticated principal userId: " + authenticatedUserId);

        if (!authenticatedUserId.equals(userId)) {
            System.out.println("DEBUG: Identity MISMATCH! Access denied (403).");
            return ResponseEntity.status(403).build(); // Forbidden
        }

        return ResponseEntity.ok(notificationService.getUserNotifications(userId));
    }

    // 3. Mark notification as read (For Frontend)
    @PatchMapping(NotificationEndpoint.MARK_AS_READ)
    public ResponseEntity<Void> markAsRead(@PathVariable UUID id) {
        UUID authenticatedUserId = getAuthenticatedUserId();
        boolean success = notificationService.markAsRead(id, authenticatedUserId);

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
