package pk.org.gcm.android.data.model

data class PlatformStats(
    val verifiedActivities: Int,
    val activeVolunteers: Int,
    val treesPlanted: Int,
    val wasteCollectedKg: Double,
    val wasteRecycledKg: Double = 0.0,
    val volunteerHours: Double = 0.0,
    val localities: Int = 0,
    val campaignsActive: Int,
    val tehsilsCovered: Int,
) {
    val volunteers: Int get() = activeVolunteers
}

data class GalleryItem(
    val id: String,
    val title: String,
    val caption: String,
    val pillarKey: String,
    val imageUrl: String? = null,
    val color: String = "#087F5B",
)