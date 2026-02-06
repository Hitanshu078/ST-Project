package com.example.SEHRA.entities.Coordinator;

import jakarta.persistence.*;
import lombok.*;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "application_pec_assignments")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ApplicationPecAssignment {

    @Id
    @GeneratedValue
    private UUID id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "application_id", nullable = false, unique = true)
    private Application application;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "pec_member_id", nullable = false)
    private PecMember pecMember;

    @Column(name = "review_status")
    private String reviewStatus;

    @Column(name = "assigned_at")
    private LocalDateTime assignedAt;
}
