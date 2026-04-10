package com.example.SEHRA.services.Admin;

import com.example.SEHRA.dto.Admin.getAllCoordinators.CoordinatorSummaryDTO;
import com.example.SEHRA.dto.Admin.getAllPecMembers.PecMemberSummaryDTO;
import com.example.SEHRA.dto.Admin.getAllPIs.PISummaryDTO;
import com.example.SEHRA.dto.Admin.getAllUsers.UserSummaryDTO;
import com.example.SEHRA.dto.Admin.getCoordinatorReviewStats.CoordinatorReviewStatsDTO;
import com.example.SEHRA.dto.Admin.getPecReviewStats.PecReviewStatsDTO;

import com.example.SEHRA.entities.*;
import com.example.SEHRA.repositories.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;
import lombok.RequiredArgsConstructor;

@RequiredArgsConstructor
@Service
public class AdminUserManagementService {

    private final UserRepository userRepository;
    private final PIRepository piRepository;
    private final CoordinatorRepository coordinatorRepository;
    private final PecMemberRepository pecMemberRepository;
    private final ProposalReviewRepository reviewRepository;
    private final com.example.SEHRA.services.notifications.NotificationService notificationService;

    // -------------------------------------------------------------------------
    // User overview
    // -------------------------------------------------------------------------

    /**
     * Returns all non-admin users (PI, COORDINATOR, PEC) with their access details.
     */
    @Transactional(readOnly = true)
    public List<UserSummaryDTO> getAllUsers() {
        List<UserSummaryDTO> users = new ArrayList<>();

        for (PI pi : piRepository.findAllPIs()) {
            userRepository.findById(pi.getUserId()).ifPresent(user -> users.add(UserSummaryDTO.builder()
                    .userId(user.getId())
                    .name(pi.getName())
                    .email(user.getEmail())
                    .role(user.getRole())
                    .accessEnabled(user.getAccessEnabled())
                    .createdAt(user.getCreatedAt())
                    .build()));
        }

        for (Coordinator coordinator : coordinatorRepository.findAllCoordinators()) {
            userRepository.findById(coordinator.getUserId()).ifPresent(user -> users.add(UserSummaryDTO.builder()
                    .userId(user.getId())
                    .name(coordinator.getName())
                    .email(user.getEmail())
                    .role(user.getRole())
                    .accessEnabled(user.getAccessEnabled())
                    .createdAt(user.getCreatedAt())
                    .build()));
        }

        for (PecMember pecMember : pecMemberRepository.findAllPecMembers()) {
            userRepository.findById(pecMember.getUserId()).ifPresent(user -> users.add(UserSummaryDTO.builder()
                    .userId(user.getId())
                    .name(pecMember.getName())
                    .email(user.getEmail())
                    .role(user.getRole())
                    .accessEnabled(user.getAccessEnabled())
                    .createdAt(user.getCreatedAt())
                    .build()));
        }

        return users;
    }

    /**
     * Returns all PI users with their profile and access details.
     */
    @Transactional(readOnly = true)
    public List<PISummaryDTO> getAllPIs() {
        List<PISummaryDTO> result = new ArrayList<>();

        for (PI pi : piRepository.findAllPIs()) {
            userRepository.findById(pi.getUserId()).ifPresent(user -> result.add(PISummaryDTO.builder()
                    .userId(user.getId())
                    .piId(pi.getId())
                    .name(pi.getName())
                    .email(user.getEmail())
                    .accessEnabled(user.getAccessEnabled())
                    .createdAt(user.getCreatedAt())
                    .build()));
        }

        return result;
    }

    /**
     * Returns all coordinator users with their profile and access details.
     */
    @Transactional(readOnly = true)
    public List<CoordinatorSummaryDTO> getAllCoordinators() {
        List<CoordinatorSummaryDTO> result = new ArrayList<>();

        for (Coordinator coordinator : coordinatorRepository.findAllCoordinators()) {
            userRepository.findById(coordinator.getUserId())
                    .ifPresent(user -> result.add(CoordinatorSummaryDTO.builder()
                            .userId(user.getId())
                            .coordinatorId(coordinator.getId())
                            .name(coordinator.getName())
                            .email(user.getEmail())
                            .accessEnabled(user.getAccessEnabled())
                            .createdAt(user.getCreatedAt())
                            .build()));
        }

        return result;
    }

    /**
     * Returns all PEC member users with their profile and access details.
     */
    @Transactional(readOnly = true)
    public List<PecMemberSummaryDTO> getAllPecMembers() {
        List<PecMemberSummaryDTO> result = new ArrayList<>();

        for (PecMember pecMember : pecMemberRepository.findAllPecMembers()) {
            userRepository.findById(pecMember.getUserId()).ifPresent(user -> result.add(PecMemberSummaryDTO.builder()
                    .userId(user.getId())
                    .pecMemberId(pecMember.getId())
                    .name(pecMember.getName())
                    .expertiseArea(pecMember.getExpertiseArea())
                    .email(user.getEmail())
                    .accessEnabled(user.getAccessEnabled())
                    .createdAt(user.getCreatedAt())
                    .build()));
        }

        return result;
    }

    // -------------------------------------------------------------------------
    // Review statistics
    // -------------------------------------------------------------------------

    /**
     * Returns approve/reject/revision counts per PEC member.
     */
    @Transactional(readOnly = true)
    public List<PecReviewStatsDTO> getPecReviewStats() {
        List<Object[]> rows = reviewRepository.countDecisionsByRole(UserRole.PEC.name());

        // Aggregate counts keyed by reviewerId
        Map<UUID, long[]> countsMap = new LinkedHashMap<>();
        for (Object[] row : rows) {
            UUID reviewerId = (UUID) row[0];
            ReviewDecision decision = parseReviewDecision(row[1]);
            long count = toLong(row[2]);

            if (decision == null) {
                continue;
            }

            countsMap.putIfAbsent(reviewerId, new long[3]); // [approve, reject, revision]
            long[] counts = countsMap.get(reviewerId);

            if (decision == ReviewDecision.APPROVE)
                counts[0] += count;
            if (decision == ReviewDecision.REJECT)
                counts[1] += count;
            if (decision == ReviewDecision.REVISION)
                counts[2] += count;
        }

        List<PecReviewStatsDTO> result = new ArrayList<>();

        for (Map.Entry<UUID, long[]> entry : countsMap.entrySet()) {
            UUID reviewerId = entry.getKey();
            long[] counts = entry.getValue();

            // reviewerId here is the userId of the PEC member
            pecMemberRepository.findByUserId(reviewerId).ifPresent(pecMember -> result.add(PecReviewStatsDTO.builder()
                    .userId(reviewerId)
                    .pecMemberId(pecMember.getId())
                    .name(pecMember.getName())
                    .expertiseArea(pecMember.getExpertiseArea())
                    .approveCount(counts[0])
                    .rejectCount(counts[1])
                    .revisionCount(counts[2])
                    .build()));
        }

        return result;
    }

    /**
     * Returns approve/reject/revision counts per coordinator.
     */
    @Transactional(readOnly = true)
    public List<CoordinatorReviewStatsDTO> getCoordinatorReviewStats() {
        List<Object[]> rows = reviewRepository.countDecisionsByRole(UserRole.COORDINATOR.name());

        Map<UUID, long[]> countsMap = new LinkedHashMap<>();
        for (Object[] row : rows) {
            UUID reviewerId = (UUID) row[0];
            ReviewDecision decision = parseReviewDecision(row[1]);
            long count = toLong(row[2]);

            if (decision == null) {
                continue;
            }

            countsMap.putIfAbsent(reviewerId, new long[3]);
            long[] counts = countsMap.get(reviewerId);

            if (decision == ReviewDecision.APPROVE)
                counts[0] += count;
            if (decision == ReviewDecision.REJECT)
                counts[1] += count;
            if (decision == ReviewDecision.REVISION)
                counts[2] += count;
        }

        List<CoordinatorReviewStatsDTO> result = new ArrayList<>();

        for (Map.Entry<UUID, long[]> entry : countsMap.entrySet()) {
            UUID reviewerId = entry.getKey();
            long[] counts = entry.getValue();

            coordinatorRepository.findByUserId(reviewerId)
                    .ifPresent(coordinator -> result.add(CoordinatorReviewStatsDTO.builder()
                            .userId(reviewerId)
                            .coordinatorId(coordinator.getId())
                            .name(coordinator.getName())
                            .approveCount(counts[0])
                            .rejectCount(counts[1])
                            .revisionCount(counts[2])
                            .build()));
        }

        return result;
    }

    // -------------------------------------------------------------------------
    // Access management
    // -------------------------------------------------------------------------

    /**
     * Enables or disables a user's access. Admins cannot be targeted.
     */
    @Transactional
    public void setUserAccess(UUID targetUserId, Boolean accessEnabled) {
        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getRole() == UserRole.ADMIN) {
            throw new IllegalArgumentException("Cannot modify access for admin accounts");
        }

        userRepository.updateAccessEnabled(targetUserId, accessEnabled);

        String status = accessEnabled ? "ENABLED" : "DISABLED";
        notificationService.notifyUser(targetUserId, "Account Access Status Updated",
                "Your account access on SEHRA platform has been " + status + " by the admin.", true, false);
    }

    /**
     * Revokes access for a PI. Validates the user holds the PI role.
     */
    @Transactional
    public void revokePI(UUID targetUserId) {
        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getRole() != UserRole.PI) {
            throw new IllegalArgumentException("The specified user is not a PI");
        }

        userRepository.updateAccessEnabled(targetUserId, false);
        notificationService.notifyUser(targetUserId, "Account Access Revoked",
                "Your account access as a PI on SEHRA platform has been revoked by the admin.", true, false);
    }

    /**
     * Revokes access for a coordinator. Validates the user holds the COORDINATOR
     * role.
     */
    @Transactional
    public void revokeCoordinator(UUID targetUserId) {
        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getRole() != UserRole.COORDINATOR) {
            throw new IllegalArgumentException("The specified user is not a coordinator");
        }

        userRepository.updateAccessEnabled(targetUserId, false);
        notificationService.notifyUser(targetUserId, "Account Access Revoked",
                "Your account access as a Coordinator on SEHRA platform has been revoked by the admin.", true, false);
    }

    /**
     * Revokes access for a PEC member. Validates the user holds the PEC role.
     */
    @Transactional
    public void revokePecMember(UUID targetUserId) {
        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getRole() != UserRole.PEC) {
            throw new IllegalArgumentException("The specified user is not a PEC member");
        }

        userRepository.updateAccessEnabled(targetUserId, false);
        notificationService.notifyUser(targetUserId, "Account Access Revoked",
                "Your account access as a PEC Member on SEHRA platform has been revoked by the admin.", true, false);
    }


    private ReviewDecision parseReviewDecision(Object rawDecision) {
        if (rawDecision == null) {
            return null;
        }

        if (rawDecision instanceof ReviewDecision decision) {
            return decision;
        }

        return ReviewDecision.valueOf(rawDecision.toString());
    }

    private long toLong(Object value) {
        if (value instanceof Number number) {
            return number.longValue();
        }

        return Long.parseLong(value.toString());
    }
}
