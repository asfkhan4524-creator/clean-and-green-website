package pk.org.gcm.android.data.model

data class Achievement(
    val id: String,
    val userId: String,
    val badgeKey: String,
    val title: String,
    val description: String,
    val color: String,
    val earnedAt: String,
)