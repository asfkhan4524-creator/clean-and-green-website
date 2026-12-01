package pk.org.gcm.android.data.demo

import pk.org.gcm.android.data.model.*
import pk.org.gcm.android.data.repository.DataRepository
import pk.org.gcm.android.data.repository.LoginResult

class DemoRepository : DataRepository {

    private var currentUserId: String? = null
    private val submittedActivities = mutableListOf<Activity>()

    override val isDemoMode: Boolean = true

    override suspend fun signIn(email: String, password: String): LoginResult {
        val cred = DemoCredentials.match(email, password)
            ?: return LoginResult.Failure("Invalid demo credentials. See hints on the login screen.")
        val user = DemoData.userById(cred.userId) ?: return LoginResult.Failure("User not found")
        currentUserId = user.id
        return LoginResult.Success(user)
    }

    override suspend fun registerVolunteer(
        fullName: String,
        email: String,
        password: String,
        phone: String?,
    ): LoginResult {
        val user = User(
            id = "user-demo-${email.hashCode()}",
            fullName = fullName,
            email = email,
            phone = phone,
            role = UserRole.VOLUNTEER,
            status = UserStatus.PENDING,
            volunteerCode = "GCM-V-NEW",
            districtId = DemoData.district.id,
        )
        currentUserId = user.id
        return LoginResult.Success(user)
    }

    override suspend fun signOut() {
        currentUserId = null
    }

    override fun currentUser(): User? = currentUserId?.let { DemoData.userById(it) }

    override suspend fun getPlatformStats(): PlatformStats = DemoData.stats

    override suspend fun getPillars(): List<Pillar> = DemoData.pillars

    override suspend fun getCategories(): List<Category> = DemoData.categories

    override suspend fun getPublicActivities(): List<Activity> =
        (DemoData.activities + submittedActivities).filter { it.isPublic }

    override suspend fun getMyActivities(userId: String): List<Activity> =
        (DemoData.activities + submittedActivities).filter { it.userId == userId }

    override suspend fun getActivitiesForReview(): List<Activity> =
        (DemoData.activities + submittedActivities).filter {
            it.status == ActivityStatus.SUBMITTED || it.status == ActivityStatus.UNDER_REVIEW
        }

    override suspend fun submitActivityDraft(
        userId: String,
        title: String,
        categoryId: String,
        description: String,
    ): Activity {
        val category = DemoData.categories.find { it.id == categoryId } ?: DemoData.categories.first()
        val pillar = DemoData.pillars.find { it.id == category.pillarId } ?: DemoData.pillars.first()
        val user = DemoData.userById(userId)
        val activity = Activity(
            id = "act-local-${System.currentTimeMillis()}",
            code = "GCM-DEMO-${submittedActivities.size + 1}",
            title = title,
            categoryId = category.id,
            categoryName = category.name,
            categoryColor = category.color ?: "#087F5B",
            pillarTitle = pillar.title,
            description = description,
            userId = userId,
            authorName = user?.fullName ?: "Volunteer",
            dateIso = java.time.LocalDate.now().toString(),
            districtName = DemoData.district.name,
            tehsilName = DemoData.tehsils.first().name,
            ucName = DemoData.unionCouncils.first().name,
            lat = DemoData.district.lat,
            lng = DemoData.district.lng,
            participants = 1,
            status = ActivityStatus.SUBMITTED,
            isPublic = false,
        )
        submittedActivities.add(0, activity)
        return activity
    }

    override suspend fun getCampaigns(): List<Campaign> = DemoData.campaigns

    override suspend fun getMyCampaigns(userId: String): List<Campaign> =
        DemoData.campaigns.take(2)

    override suspend fun getNotifications(userId: String): List<AppNotification> =
        DemoData.notifications.filter { it.userId == userId }

    override suspend fun getAchievements(userId: String): List<Achievement> =
        DemoData.achievements.filter { it.userId == userId }

    override suspend fun getGallery(): List<GalleryItem> = DemoData.gallery

    override suspend fun getUsers(): List<User> = DemoData.users

    override suspend fun getDistricts(): List<District> = listOf(DemoData.district)

    override suspend fun getTehsils(districtId: String): List<Tehsil> =
        DemoData.tehsils.filter { it.districtId == districtId }

    override suspend fun getUnionCouncils(tehsilId: String): List<UnionCouncil> =
        DemoData.unionCouncils.filter { it.tehsilId == tehsilId }
}