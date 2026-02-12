package com.example.SEHRA.repositories.Coordinator;
import com.example.SEHRA.entities.Coordinator.Application;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface ApplicationRepository extends JpaRepository<Application, UUID> {

}
