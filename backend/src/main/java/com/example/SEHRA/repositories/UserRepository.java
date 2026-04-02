package com.example.SEHRA.repositories;

import com.example.SEHRA.entities.User;
import com.example.SEHRA.entities.UserRole;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface UserRepository extends JpaRepository<User, UUID> {

    @Modifying
    @Query("""
        UPDATE User u
        SET u.accessEnabled = :accessEnabled
        WHERE u.id = :userId
        """)
    void updateAccessEnabled(@Param("userId") UUID userId, @Param("accessEnabled") Boolean accessEnabled);
}
