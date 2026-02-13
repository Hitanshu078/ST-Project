package com.example.SEHRA.entities.Coordinator;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "pec_members")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PecMember {

    @Id
    @GeneratedValue
    private UUID id;

    @Column(name = "pec_member_number", nullable = false, unique = true)
    private String pecMemberNumber;

    @Column(nullable = false, length = 150)
    private String name;

    @Column(name = "expertise_area")
    private String expertiseArea;

    @Column(name = "is_active")
    private Boolean isActive;

    @Column(name = "created_at")
    private LocalDateTime createdAt;
}
