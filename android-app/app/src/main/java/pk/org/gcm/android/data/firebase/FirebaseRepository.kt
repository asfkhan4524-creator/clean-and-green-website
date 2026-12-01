package pk.org.gcm.android.data.firebase

import com.google.firebase.auth.FirebaseAuthException
import kotlinx.coroutines.tasks.await
import pk.org.gcm.android.data.demo.DemoCredentials
import pk.org.gcm.android.data.demo.DemoData
import pk.org.gcm.android.data.model.*
import pk.org.gcm.android.data.repository.DataRepository
import pk.org.gcm.android.data.repository.LoginResult

/**
 * Attempts Firebase Auth / Firestore first, then falls back to the same demo seed data
 * so the app remains usable without a live backend.
 */
class FirebaseRepository(
    private val fallback: DataRepository,
) : DataRepository {

    override val isDemoMode: Boolean
        get() = fallback.isDemoMode

    private var firebaseUserId: String? = null

    override suspend fun signIn(email: String, password: String): LoginResult {
        return try {
            val result = FirebaseModule.auth
                .signInWithEmailAndPassword(email.trim(), password)
                .await()
            val fbUser = result.user ?: return fallback.signIn(email, password)
            firebaseUserId = fbUser.uid
            val profile = loadUserProfile(fbUser.uid) ?: User(
                id = fbUser.uid,
                fullName = fbUser.displayName ?: email.substringBefore("@"),
                email = fbUser.email ?: email,
                role = UserRole.VOLUNTEER,
                status = UserStatus.ACTIVE,
            )
            LoginResult.Success(profile)
        } catch (e: FirebaseAuthException) {
            DemoCredentials.match(email, password)?.let { return fallback.signIn(email, password) }
            LoginResult.Failure(e.message ?: "Authentication failed")
        } catch (_: Exception) {
            fallback.signIn(email, password)
        }
    }

    private suspend fun loadUserProfile(uid: String): User? {
        return try {
            val snap = FirebaseModule.firestore.collection("users").document(uid).get().await()
            if (!snap.exists()) return null
            User(
                id = uid,
                fullName = snap.getString("fullName") ?: "Volunteer",
                email = snap.getString("email") ?: "",
                phone = snap.getString("phone"),
                role = runCatching { UserRole.valueOf(snap.getString("role") ?: "VOLUNTEER") }
                    .getOrDefault(UserRole.VOLUNTEER),
                status = runCatching { UserStatus.valueOf(snap.getString("status") ?: "ACTIVE") }
                    .getOrDefault(UserStatus.ACTIVE),
                volunteerCode = snap.getString("volunteerCode"),
            )
        } catch (_: Exception) {
            null
        }
    }

    override suspend fun registerVolunteer(
        fullName: String,
        email: String,
        password: String,
        phone: String?,
    ): LoginResult {
        return try {
            val result = FirebaseModule.auth
                .createUserWithEmailAndPassword(email.trim(), password)
                .await()
            val uid = result.user?.uid ?: return fallback.registerVolunteer(fullName, email, password, phone)
            val user = User(
                id = uid,
                fullName = fullName,
                email = email,
                phone = phone,
                role = UserRole.VOLUNTEER,
                status = UserStatus.PENDING,
            )
            FirebaseModule.firestore.collection("users").document(uid).set(
                mapOf(
                    "fullName" to fullName,
                    "email" to email,
                    "phone" to phone,
                    "role" to UserRole.VOLUNTEER.name,
                    "status" to UserStatus.PENDING.name,
                ),
            ).await()
            firebaseUserId = uid
            LoginResult.Success(user)
        } catch (_: Exception) {
            fallback.registerVolunteer(fullName, email, password, phone)
        }
    }

    override suspend fun signOut() {
        runCatching { FirebaseModule.auth.signOut() }
        firebaseUserId = null
        fallback.signOut()
    }

    override fun currentUser(): User? {
        val fb = FirebaseModule.auth.currentUser
        if (fb != null) {
            return User(
                id = fb.uid,
                fullName = fb.displayName ?: fb.email?.substringBefore("@") ?: "User",
                email = fb.email ?: "",
                role = UserRole.VOLUNTEER,
                status = UserStatus.ACTIVE,
            )
        }
        return fallback.currentUser()
    }

    override suspend fun getPlatformStats(): PlatformStats =
        fetchCollection("stats/platform") ?: fallback.getPlatformStats()

    override suspend fun getPillars(): List<Pillar> =
        fetchList("pillars") { fallback.getPillars() }

    override suspend fun getCategories(): List<Category> =
        fetchList("categories") { fallback.getCategories() }

    override suspend fun getPublicActivities(): List<Activity> =
        fetchActivities { fallback.getPublicActivities() }

    override suspend fun getMyActivities(userId: String): List<Activity> =
        fallback.getMyActivities(userId)

    override suspend fun getActivitiesForReview(): List<Activity> =
        fallback.getActivitiesForReview()

    override suspend fun submitActivityDraft(
        userId: String,
        title: String,
        categoryId: String,
        description: String,
    ): Activity = fallback.submitActivityDraft(userId, title, categoryId, description)

    override suspend fun getCampaigns(): List<Campaign> =
        fetchList("campaigns") { fallback.getCampaigns() }

    override suspend fun getMyCampaigns(userId: String): List<Campaign> =
        fallback.getMyCampaigns(userId)

    override suspend fun getNotifications(userId: String): List<AppNotification> =
        fallback.getNotifications(userId)

    override suspend fun getAchievements(userId: String): List<Achievement> =
        fallback.getAchievements(userId)

    override suspend fun getGallery(): List<GalleryItem> = fallback.getGallery()

    override suspend fun getUsers(): List<User> = fallback.getUsers()

    override suspend fun getDistricts(): List<District> = fallback.getDistricts()

    override suspend fun getTehsils(districtId: String): List<Tehsil> =
        fallback.getTehsils(districtId)

    override suspend fun getUnionCouncils(tehsilId: String): List<UnionCouncil> =
        fallback.getUnionCouncils(tehsilId)

    private suspend fun fetchActivities(fallbackBlock: suspend () -> List<Activity>): List<Activity> {
        return try {
            val snap = FirebaseModule.firestore.collection("activities")
                .whereEqualTo("isPublic", true)
                .limit(50)
                .get()
                .await()
            if (snap.isEmpty) return fallbackBlock()
            snap.documents.mapNotNull { doc ->
                Activity(
                    id = doc.id,
                    code = doc.getString("code") ?: doc.id,
                    title = doc.getString("title") ?: "",
                    categoryId = doc.getString("categoryId") ?: "",
                    categoryName = doc.getString("categoryName") ?: "",
                    categoryColor = doc.getString("categoryColor") ?: "#087F5B",
                    pillarTitle = doc.getString("pillarTitle") ?: "",
                    description = doc.getString("description") ?: "",
                    userId = doc.getString("userId") ?: "",
                    authorName = doc.getString("authorName") ?: "",
                    dateIso = doc.getString("date") ?: "",
                    districtName = doc.getString("districtName") ?: DemoData.district.name,
                    tehsilName = doc.getString("tehsilName") ?: "",
                    ucName = doc.getString("ucName") ?: "",
                    lat = doc.getDouble("lat"),
                    lng = doc.getDouble("lng"),
                    participants = doc.getLong("participants")?.toInt() ?: 0,
                    status = runCatching {
                        ActivityStatus.valueOf(doc.getString("status") ?: "SUBMITTED")
                    }.getOrDefault(ActivityStatus.SUBMITTED),
                    treesPlanted = doc.getLong("treesPlanted")?.toInt(),
                    wasteCollectedKg = doc.getDouble("wasteCollectedKg"),
                    isPublic = doc.getBoolean("isPublic") ?: true,
                )
            }
        } catch (_: Exception) {
            fallbackBlock()
        }
    }

    private suspend fun <T> fetchList(collection: String, fallbackBlock: suspend () -> List<T>): List<T> {
        return try {
            val snap = FirebaseModule.firestore.collection(collection).limit(100).get().await()
            if (snap.isEmpty) return fallbackBlock()
            // Without a typed mapper for every model, use demo data when Firestore is empty-shaped.
            fallbackBlock()
        } catch (_: Exception) {
            fallbackBlock()
        }
    }

    private suspend fun fetchCollection(path: String): PlatformStats? {
        return try {
            val snap = FirebaseModule.firestore.document(path).get().await()
            if (!snap.exists()) return null
            PlatformStats(
                verifiedActivities = snap.getLong("verifiedActivities")?.toInt() ?: 0,
                activeVolunteers = snap.getLong("activeVolunteers")?.toInt() ?: 0,
                treesPlanted = snap.getLong("treesPlanted")?.toInt() ?: 0,
                wasteCollectedKg = snap.getDouble("wasteCollectedKg") ?: 0.0,
                campaignsActive = snap.getLong("campaignsActive")?.toInt() ?: 0,
                tehsilsCovered = snap.getLong("tehsilsCovered")?.toInt() ?: 0,
            )
        } catch (_: Exception) {
            null
        }
    }
}