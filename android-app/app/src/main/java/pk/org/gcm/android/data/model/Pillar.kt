package pk.org.gcm.android.data.model

data class Pillar(
    val id: String,
    val key: String,
    val title: String,
    val titleUr: String? = null,
    val description: String,
    val icon: String,
    val color: String,
    val sortOrder: Int = 0,
)