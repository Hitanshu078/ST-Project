package com.example.SEHRA.repositories;

import com.example.SEHRA.entities.Coordinator;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface CoordinatorRepository extends JpaRepository<Coordinator, UUID> {

    /**
     * Find all coordinators
     */
    @Query("""
        SELECT c FROM Coordinator c
        ORDER BY c.name ASC
        """)
    List<Coordinator> findAllCoordinators();

    /**
     * Find coordinator by user ID
     */
    @Query("""
        SELECT c FROM Coordinator c
        WHERE c.userId = :userId
        """)
    Optional<Coordinator> findByUserId(@Param("userId") UUID userId);

    /**
     * Find coordinator by ID
     */
    @Query("""
        SELECT c FROM Coordinator c
        WHERE c.id = :coordinatorId
        """)
    Optional<Coordinator> findById(@Param("coordinatorId") UUID coordinatorId);
}