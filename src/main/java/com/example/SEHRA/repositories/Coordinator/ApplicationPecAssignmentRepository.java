package com.example.SEHRA.repositories.Coordinator;

import com.example.SEHRA.entities.Coordinator.ApplicationPecAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;


import java.util.List;
import java.util.UUID;

@Repository
public interface ApplicationPecAssignmentRepository
        extends JpaRepository<ApplicationPecAssignment, UUID> {

    boolean existsByApplicationId(UUID applicationId);


    @Query("""
        SELECT apa
        FROM ApplicationPecAssignment apa
        JOIN FETCH apa.application
        WHERE apa.pecMember.id = :pecMemberId
    """)
    List<ApplicationPecAssignment> findByPecMemberId(UUID pecMemberId);
}
