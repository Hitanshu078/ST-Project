package com.example.authservice.repositories;

import com.example.authservice.entities.PI;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface PIRepository extends JpaRepository<PI, UUID> {
}
