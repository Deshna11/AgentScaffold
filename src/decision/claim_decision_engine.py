from dataclasses import dataclass
from enum import Enum

from models.project_profile import ProjectClaim


class ClaimStatus(str, Enum):
    ACCEPTED = "accepted"
    NEEDS_VERIFICATION = "needs_verification"
    NEEDS_USER_INPUT = "needs_user_input"
    REJECTED = "rejected"
    CONFLICTED = "conflicted"


@dataclass
class ClaimDecision:
    claim: ProjectClaim
    status: ClaimStatus
    reason: str


class ClaimDecisionEngine:
    DEFAULT_THRESHOLDS = {
        "accept": 0.90,
        "verify": 0.70,
        "user_input": 0.40,
    }

    CATEGORY_THRESHOLDS = {
        "language": {
            "accept": 0.85,
            "verify": 0.60,
            "user_input": 0.30,
        },
        "framework": {
            "accept": 0.90,
            "verify": 0.60,
            "user_input": 0.40,
        },
        "database": {
            "accept": 0.90,
            "verify": 0.60,
            "user_input": 0.40,
        },
    }

    def decide(self, claim: ProjectClaim) -> ClaimDecision:
        thresholds = self.CATEGORY_THRESHOLDS.get(
            claim.category,
            self.DEFAULT_THRESHOLDS,
        )

        confidence = claim.detection_confidence

        if confidence >= thresholds["accept"]:
            return ClaimDecision(
                claim=claim,
                status=ClaimStatus.ACCEPTED,
                reason=(
                    f"Confidence {confidence:.2f} meets the "
                    f"acceptance threshold "
                    f"{thresholds['accept']:.2f}."
                ),
            )

        if confidence >= thresholds["verify"]:
            return ClaimDecision(
                claim=claim,
                status=ClaimStatus.NEEDS_VERIFICATION,
                reason=(
                    f"Confidence {confidence:.2f} is below the "
                    "acceptance threshold but has enough evidence "
                    "for automated verification."
                ),
            )

        if confidence >= thresholds["user_input"]:
            return ClaimDecision(
                claim=claim,
                status=ClaimStatus.NEEDS_USER_INPUT,
                reason=(
                    f"Confidence {confidence:.2f} is too weak for "
                    "automatic acceptance and may require user "
                    "clarification."
                ),
            )

        return ClaimDecision(
            claim=claim,
            status=ClaimStatus.REJECTED,
            reason=(
                f"Confidence {confidence:.2f} is below the minimum "
                "usable evidence threshold."
            ),
        )

    def decide_many(
        self,
        claims: list[ProjectClaim],
    ) -> list[ClaimDecision]:
        return [
            self.decide(claim)
            for claim in claims
        ]