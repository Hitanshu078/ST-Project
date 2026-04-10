package com.SEHRA.notification.Services;

import com.SEHRA.notification.DTO.*;

import org.springframework.stereotype.Service;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@Service
public class NotificationsService {

    private final InAppNotificationService inAppService;
    private final EmailService emailService;

    public String notifyUser(NotificationRequestDTO request) {

        StringBuilder status = new StringBuilder();
        if(request.isInAppRequired()){
            inAppService.createNotification(
                request.getUserId(),
                request.getTitle(),
                request.getMessage());
            status.append("In-app created. ");
        }

        if (request.isEmailRequired()) {
            emailService.sendEmail(request.getEmail(), request.getTitle(), request.getMessage());
            status.append("Email queued. ");
        }

        return status.toString().trim();
    }

}
