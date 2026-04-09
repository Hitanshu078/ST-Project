package com.example.SEHRA.services.notifications;

import java.util.UUID;
import org.springframework.beans.factory.annotation.Autowired;

import lombok.extern.slf4j.Slf4j;

import com.example.SEHRA.dto.Notification.NotificationRequestDTO;
import com.example.SEHRA.dto.Notification.NotificationStatusDTO;
import org.springframework.stereotype.Service;

import com.example.SEHRA.clients.NotificationClient;
import com.example.SEHRA.repositories.ProposalCoordinatorAssignmentRepository;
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

    public NotificationStatusDTO notifyCoordinator(UUID proposalId, String title, String message) {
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
        NotificationRequestDTO notification = NotificationRequestDTO.builder()
                .userId(coordinator.getUserId())
                .title(title)
                .message(message)
                .build();

        return notificationClient.sendNotification(notification);
    }

    public NotificationStatusDTO notifyPI(UUID proposalId, String title, String message) {
        var assignmentOpt = proposalRepository.findById(proposalId);

        if (assignmentOpt.isEmpty()) {
            return NotificationStatusDTO.builder()
                    .success(false)
                    .message("No PI for proposal " + proposalId)
                    .build();
        }

        var proposal = assignmentOpt.get();

        var piId = proposal.getPiId();

        NotificationRequestDTO notification = NotificationRequestDTO.builder()
                .userId(piId)
                .title(title)
                .message(message)
                .build();

        return notificationClient.sendNotification(notification);
    }

}
