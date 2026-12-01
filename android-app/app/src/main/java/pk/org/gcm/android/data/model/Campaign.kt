package pk.org.gcm.android.data.model

data class Campaign(
    val id: String,
    val title: String,
    val titleUr: String? = null,
    val description: String,
    val pillarId: String,
    val status: String,
    val startDate: String,
    val endDate: String?,
    val targetParticipants: Int,
    val registeredCount: Int,
    val imageUrl: String? = null,
)