package com.example.SEHRA.repositories.Coordinator;

import com.example.SEHRA.entities.Coordinator.PecMember;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;


import java.util.List;
import java.util.UUID;

@Repository
public interface PecMemberRepository extends JpaRepository<PecMember, UUID> {

    List<PecMember> findByIsActiveTrue();

}
