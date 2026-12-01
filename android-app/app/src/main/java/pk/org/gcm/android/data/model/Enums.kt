package pk.org.gcm.android.data.model

enum class UserRole {
    VOLUNTEER,
    COORDINATOR,
    DISTRICT_ADMIN,
    SUPER_ADMIN,
}

enum class UserStatus {
    PENDING,
    ACTIVE,
    SUSPENDED,
    INACTIVE,
}

enum class ActivityStatus {
    DRAFT,
    SUBMITTED,
    UNDER_REVIEW,
    VERIFIED,
    REJECTED,
    CORRECTION,
}

fun UserRole.isAdmin(): Boolean =
    this == UserRole.DISTRICT_ADMIN || this == UserRole.SUPER_ADMIN

fun UserRole.canVerify(): Boolean =
    isAdmin() || this == UserRole.COORDINATOR

fun ActivityStatus.label(): String = when (this) {
    ActivityStatus.DRAFT -> "Draft"
    ActivityStatus.SUBMITTED -> "Submitted"
    ActivityStatus.UNDER_REVIEW -> "Under Review"
    ActivityStatus.VERIFIED -> "Verified"
    ActivityStatus.REJECTED -> "Rejected"
    ActivityStatus.CORRECTION -> "Requires Correction"
}

fun UserRole.label(): String = when (this) {
    UserRole.VOLUNTEER -> "Community Volunteer"
    UserRole.COORDINATOR -> "Local Coordinator"
    UserRole.DISTRICT_ADMIN -> "District Administrator"
    UserRole.SUPER_ADMIN -> "Super Admin"
}