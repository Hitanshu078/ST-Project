package com.example.SEHRA.entities;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import lombok.Builder;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "proposal_reviews")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ProposalReviews {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "proposal_version_id", nullable = false)
    private ProposalVersions proposalVersion;

    @Column(name = "reviewer_id", nullable = false)
    private UUID reviewerId;

    // COORDINATOR / PEC
    @Column(name = "reviewer_role", length = 20)
    private String reviewerRole;

    // APPROVE / REJECT / REVISION
    @Column(length = 20)
    private String decision;

    @Column(columnDefinition = "TEXT")
    private String remarks;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }
}
