package pk.org.gcm.android.data.model

data class User(
    val id: String,
    val fullName: String,
    val email: String,
    val phone: String? = null,
    val role: UserRole,
    val status: UserStatus = UserStatus.ACTIVE,
    val volunteerCode: String? = null,
    val districtId: String? = null,
    val tehsilId: String? = null,
    val unionCouncilId: String? = null,
    val village: String? = null,
    val category: String? = null,
)