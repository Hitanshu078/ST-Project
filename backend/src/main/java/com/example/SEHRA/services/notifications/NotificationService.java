package com.example.SEHRA.services.notifications;

import java.util.UUID;

import lombok.extern.slf4j.Slf4j;

import com.example.SEHRA.dto.Notification.NotificationRequestDTO;
import com.example.SEHRA.dto.Notification.NotificationStatusDTO;
import org.springframework.stereotype.Service;

import com.example.SEHRA.clients.NotificationClient;
import com.example.SEHRA.repositories.ProposalCoordinatorAssignmentRepository;
import com.example.SEHRA.repositories.UserRepository;
import com.example.SEHRA.entities.User;
import com.example.SEHRA.repositories.CoordinatorRepository;
import com.example.SEHRA.repositories.ProposalRepository;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@Service
@Slf4j
public class NotificationService {

    private final NotificationClient notificationClient;
    private final ProposalCoordinatorAssignmentRepository coordinatorAssignmentRepository;
    private final CoordinatorRepository coordinatorRepository;
    private final ProposalRepository proposalRepository;
    private final UserRepository userRepository;

    public NotificationStatusDTO notifyUser(UUID userId, String title, String message, boolean isEmailRequired,
            boolean isInAppRequired) {

        String email = null;
        if (isEmailRequired) {
            email = userRepository.findById(userId)
                    .map(User::getEmail)
                    .orElse(null);

            if (email == null) {
                log.warn("Email requested for user {} but no email found in database.", userId);
            }
        }

        NotificationRequestDTO notification = NotificationRequestDTO.builder()
                .userId(userId)
                .email(email)
                .title(title)
                .message(message)
                .emailRequired(isEmailRequired)
                .inAppRequired(isInAppRequired)
                .build();

        return notificationClient.sendNotification(notification);
    }

    public NotificationStatusDTO notifyCoordinator(UUID proposalId, String title, String message,
            boolean isEmailRequired, boolean isInAppRequired) {
        var assignmentOpt = coordinatorAssignmentRepository.findByProposalId(proposalId);

        if (assignmentOpt.isEmpty()) {
            return NotificationStatusDTO.builder()
                    .success(false)
                    .message("No coordinator assigned for proposal " + proposalId)
                    .build();
        }

        var coordinatorOpt = coordinatorRepository.findById(assignmentOpt.get().getCoordinatorId());

        if (coordinatorOpt.isEmpty()) {
            return NotificationStatusDTO.builder()
                    .success(false)
                    .message("Coordinator not found for proposal " + proposalId)
                    .build();
        }

        var coordinator = coordinatorOpt.get();
        return notifyUser(coordinator.getUserId(), title, message, isEmailRequired, isInAppRequired);
    }

    public NotificationStatusDTO notifyPI(UUID proposalId, String title, String message, boolean isEmailRequired,
            boolean isInAppRequired) {
        var proposalOpt = proposalRepository.findById(proposalId);

        if (proposalOpt.isEmpty()) {
            return NotificationStatusDTO.builder()
                    .success(false)
                    .message("No PI for proposal " + proposalId)
                    .build();
        }

        var proposal = proposalOpt.get();
        return notifyUser(proposal.getPiId(), title, message, isEmailRequired, isInAppRequired);
    }

}

