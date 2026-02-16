package com.example.SEHRA.services.Coordinator;

import com.example.SEHRA.dtos.Coordinator.AvailableApplicationDTO;
import com.example.SEHRA.dtos.Coordinator.CoordinatorApplicationDTO;
import com.example.SEHRA.dtos.Coordinator.PickApplicationResponseDTO;
import com.example.SEHRA.entities.Coordinator.Application;
import com.example.SEHRA.entities.Coordinator.ApplicationCoordinatorAssignment;
import com.example.SEHRA.entities.Coordinator.Coordinator;
import com.example.SEHRA.repositories.Coordinator.ApplicationCoordinatorAssignmentRepository;
import com.example.SEHRA.repositories.Coordinator.ApplicationRepository;
import com.example.SEHRA.repositories.Coordinator.CoordinatorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CoordinatorAssignmentService {

    private final ApplicationRepository applicationRepository;
    private final ApplicationCoordinatorAssignmentRepository assignmentRepository;
    private final CoordinatorRepository coordinatorRepository;

    // 🔥 Find unassigned apps
    public List<AvailableApplicationDTO> getAvailableApplications() {

        return applicationRepository.findUnassignedApplications()
                .stream()
                .map(app -> new AvailableApplicationDTO(
                        app.getId(),
                        app.getTitle()
                ))
                .collect(Collectors.toList());
    }

    // 🔥 Pick application (Race-safe)
    @Transactional
    public PickApplicationResponseDTO pickApplication(UUID applicationId, UUID coordinatorId) {

        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new RuntimeException("Application not found"));

        Coordinator coordinator = coordinatorRepository.findById(coordinatorId)
                .orElseThrow(() -> new RuntimeException("Coordinator not found"));

        ApplicationCoordinatorAssignment assignment =
                ApplicationCoordinatorAssignment.builder()
                        .application(application)
                        .coordinator(coordinator)
                        .build();

        try {
            assignmentRepository.save(assignment);

        } catch (DataIntegrityViolationException e) {
            throw new RuntimeException("Application already picked by another coordinator");
        }

        return new PickApplicationResponseDTO("Application picked successfully");
    }

    // 🔥 Coordinator dashboard
    public List<CoordinatorApplicationDTO> getCoordinatorApplications(UUID coordinatorId) {

        return assignmentRepository.findByCoordinatorId(coordinatorId)
                .stream()
                .map(assignment -> {

                    Application app = assignment.getApplication();

                    boolean canAssign =
                            app.getStatus().equals("UNDER_COORDINATOR_REVIEW");

                    boolean readOnly =
                            app.getStatus().equals("UNDER_PEC_REVIEW");

                    return CoordinatorApplicationDTO.builder()
                            .applicationId(app.getId())
                            .title(app.getTitle())
                            .description(app.getDescription())
                            .status(app.getStatus())
                            .canAssignPec(canAssign)
                            .readOnly(readOnly)
                            .build();
                })
                .collect(Collectors.toList());
    }
}
