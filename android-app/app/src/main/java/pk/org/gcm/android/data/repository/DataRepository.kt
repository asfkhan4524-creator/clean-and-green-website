package pk.org.gcm.android.data.repository

import pk.org.gcm.android.data.model.*

sealed class LoginResult {
    data class Success(val user: User) : LoginResult()
    data class Failure(val message: String) : LoginResult()
}

interface DataRepository {
    val isDemoMode: Boolean

    suspend fun signIn(email: String, password: String): LoginResult
    suspend fun registerVolunteer(fullName: String, email: String, password: String, phone: String?): LoginResult
    suspend fun signOut()
    fun currentUser(): User?

    suspend fun getPlatformStats(): PlatformStats
    suspend fun getPillars(): List<Pillar>
    suspend fun getCategories(): List<Category>
    suspend fun getPublicActivities(): List<Activity>
    suspend fun getMyActivities(userId: String): List<Activity>
    suspend fun getActivitiesForReview(): List<Activity>
    suspend fun submitActivityDraft(userId: String, title: String, categoryId: String, description: String): Activity

    suspend fun getCampaigns(): List<Campaign>
    suspend fun getMyCampaigns(userId: String): List<Campaign>
    suspend fun getNotifications(userId: String): List<AppNotification>
    suspend fun getAchievements(userId: String): List<Achievement>
    suspend fun getGallery(): List<GalleryItem>

    suspend fun getUsers(): List<User>
    suspend fun getDistricts(): List<District>
    suspend fun getTehsils(districtId: String): List<Tehsil>
    suspend fun getUnionCouncils(tehsilId: String): List<UnionCouncil>
}