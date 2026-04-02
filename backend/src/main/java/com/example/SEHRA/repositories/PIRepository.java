package com.example.SEHRA.repositories;

import com.example.SEHRA.entities.PI;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface PIRepository extends JpaRepository<PI, UUID> {

    @Query("""
        SELECT p FROM PI p
        WHERE p.userId = :userId
    """)
    Optional<PI> findByUserId(@Param("userId") UUID userId);

    @Query("""
        SELECT p FROM PI p
        ORDER BY p.name ASC
        """)
    List<PI> findAllPIs();
}
