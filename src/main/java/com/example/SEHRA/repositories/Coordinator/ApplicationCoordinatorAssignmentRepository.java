package com.example.SEHRA.repositories.Coordinator;

import com.example.SEHRA.entities.Coordinator.ApplicationCoordinatorAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;


import java.util.List;
import java.util.UUID;

@Repository
public interface ApplicationCoordinatorAssignmentRepository
        extends JpaRepository<ApplicationCoordinatorAssignment, UUID> {

    // Race condition protection check
    boolean existsByApplicationId(UUID applicationId);


    // Fetch coordinator's applications WITH the application object
    @Query("""
        SELECT aca
        FROM ApplicationCoordinatorAssignment aca
        JOIN FETCH aca.application
        WHERE aca.coordinator.id = :coordinatorId
    """)
    List<ApplicationCoordinatorAssignment> findByCoordinatorId(UUID coordinatorId);

}
