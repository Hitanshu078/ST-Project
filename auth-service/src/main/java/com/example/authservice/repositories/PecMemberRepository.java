package com.example.authservice.repositories;

import com.example.authservice.entities.PecMember;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface PecMemberRepository extends JpaRepository<PecMember, UUID> {

}
