package com.example.SEHRA.dto.Notification;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NotificationRequestDTO {
    private UUID userId;
    private String email;
    private String title;
    private String message;
    private boolean inAppRequired;
    private boolean emailRequired;
}
