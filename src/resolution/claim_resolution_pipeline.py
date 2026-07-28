from dataclasses import dataclass, field

from decision.claim_decision_engine import (
    ClaimDecision,
    ClaimDecisionEngine,
    ClaimStatus,
)
from models.project_profile import ProjectClaim
from resolution.evidence_resolver import EvidenceResolver


@dataclass
class ClaimResolutionResult:
    claim: ProjectClaim
    final_decision: ClaimDecision
    decision_history: list[ClaimDecision] = field(
        default_factory=list
    )
    verification_attempted: bool = False


class ClaimResolutionPipeline:
    def __init__(
        self,
        decision_engine: ClaimDecisionEngine,
        evidence_resolver: EvidenceResolver,
    ):
        self.decision_engine = decision_engine
        self.evidence_resolver = evidence_resolver

    def resolve(
        self,
        claim: ProjectClaim,
    ) -> ClaimResolutionResult:
        decision_history = []

        initial_decision = self.decision_engine.decide(claim)
        decision_history.append(initial_decision)

        if (
            initial_decision.status
            != ClaimStatus.NEEDS_VERIFICATION
        ):
            return ClaimResolutionResult(
                claim=claim,
                final_decision=initial_decision,
                decision_history=decision_history,
                verification_attempted=False,
            )

        resolved_claim = self.evidence_resolver.resolve(claim)

        second_decision = self.decision_engine.decide(
            resolved_claim
        )
        decision_history.append(second_decision)

        if (
            second_decision.status
            == ClaimStatus.NEEDS_VERIFICATION
        ):
            second_decision = ClaimDecision(
                claim=resolved_claim,
                status=ClaimStatus.NEEDS_USER_INPUT,
                reason=(
                    "Automated verification was attempted once, "
                    "but the available repository evidence was "
                    "still insufficient for automatic acceptance."
                ),
            )

            decision_history.append(second_decision)

        return ClaimResolutionResult(
            claim=resolved_claim,
            final_decision=second_decision,
            decision_history=decision_history,
            verification_attempted=True,
        )

    def resolve_many(
        self,
        claims: list[ProjectClaim],
    ) -> list[ClaimResolutionResult]:
        return [
            self.resolve(claim)
            for claim in claims
        ]