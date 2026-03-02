package com.example.SEHRA.repositories;

import com.example.SEHRA.entities.PI;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Optional;
import java.util.UUID;

public interface PIRepository extends JpaRepository<PI, UUID> {

    @Query("""
        SELECT p FROM PI p
        WHERE p.userId = :userId
    """)
    Optional<PI> findByUserId(@Param("userId") UUID userId);
}
