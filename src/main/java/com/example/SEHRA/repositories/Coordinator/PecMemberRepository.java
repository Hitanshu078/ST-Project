package com.example.SEHRA.repositories;

import com.example.SEHRA.entities.PecMember;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface PecMemberRepository extends JpaRepository<PecMember, UUID> {

    /**
     * Find all PEC members
     */
    @Query("""
        SELECT pm FROM PecMember pm
        ORDER BY pm.name ASC
        """)
    List<PecMember> findAllPecMembers();

    /**
     * Find PEC member by user ID
     */
    @Query("""
        SELECT pm FROM PecMember pm
        WHERE pm.userId = :userId
        """)
    Optional<PecMember> findByUserId(@Param("userId") UUID userId);

    /**
     * Find PEC members by expertise area
     */
    @Query("""
        SELECT pm FROM PecMember pm
        WHERE pm.expertiseArea LIKE %:expertiseArea%
        ORDER BY pm.name ASC
        """)
    List<PecMember> findByExpertiseArea(@Param("expertiseArea") String expertiseArea);
}
