@Service
@RequiredArgsConstructor
public class PecAssignmentService {

    private final PecMemberRepository pecMemberRepository;
    private final ApplicationPecAssignmentRepository assignmentRepository;
    private final ApplicationRepository applicationRepository;

    public List<PecMemberDTO> getAllPecMembers() {

        return pecMemberRepository.findByIsActiveTrue()
                .stream()
                .map(member -> new PecMemberDTO(
                        member.getId(),
                        member.getPecMemberNumber(),
                        member.getName(),
                        member.getExpertiseArea()
                ))
                .collect(Collectors.toList());
    }

    @Transactional
    public PecResponseDTO assignPec(UUID applicationId, UUID pecMemberId) {

        Application application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new RuntimeException("Application not found"));

        if (!application.getStatus().equals("UNDER_COORDINATOR_REVIEW")) {
            throw new RuntimeException("PEC can only be assigned during coordinator review");
        }

        if (assignmentRepository.existsByApplicationId(applicationId)) {
            throw new RuntimeException("PEC already assigned");
        }

        var pecMember = pecMemberRepository.findById(pecMemberId)
                .orElseThrow(() -> new RuntimeException("PEC member not found"));

        assignmentRepository.save(
                ApplicationPecAssignment.builder()
                        .application(application)
                        .pecMember(pecMember)
                        .build()
        );

        application.setStatus("UNDER_PEC_REVIEW");
        applicationRepository.save(application);

        return PecResponseDTO.builder()
                .applicationId(applicationId)
                .status(application.getStatus())
                .canAssignPec(false)
                .readOnly(true)
                .build();
    }
}
