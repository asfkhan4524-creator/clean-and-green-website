package pk.org.gcm.android.data.model

data class Category(
    val id: String,
    val pillarId: String,
    val name: String,
    val nameUr: String? = null,
    val icon: String,
    val color: String?,
    val sortOrder: Int = 0,
)