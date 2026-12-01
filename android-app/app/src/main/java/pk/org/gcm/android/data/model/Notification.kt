package pk.org.gcm.android.data.model

data class AppNotification(
    val id: String,
    val userId: String,
    val title: String,
    val body: String,
    val createdAt: String,
    val read: Boolean = false,
    val type: String = "INFO",
)