package pk.org.gcm.android.ui.volunteer

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Eco
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material.icons.filled.Star
import androidx.compose.material.icons.filled.Verified
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.FilterChip
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlinx.coroutines.launch
import pk.org.gcm.android.LocalAppContainer
import pk.org.gcm.android.data.model.Activity
import pk.org.gcm.android.data.model.ActivityStatus
import pk.org.gcm.android.data.model.Achievement
import pk.org.gcm.android.data.model.AppNotification
import pk.org.gcm.android.data.model.Campaign
import pk.org.gcm.android.data.model.Category
import pk.org.gcm.android.data.model.User
import pk.org.gcm.android.data.model.label
import pk.org.gcm.android.ui.components.ActivityCard
import pk.org.gcm.android.ui.components.EmptyState
import pk.org.gcm.android.ui.components.PrimaryButton
import pk.org.gcm.android.ui.components.SectionTitle
import pk.org.gcm.android.ui.components.StatCard
import pk.org.gcm.android.ui.theme.Emerald
import pk.org.gcm.android.ui.theme.Forest
import pk.org.gcm.android.ui.theme.Gold

@Composable
fun DashboardScreen(
    padding: PaddingValues,
    user: User,
    onSubmit: () -> Unit,
    onMyActivities: () -> Unit,
) {
    val repo = LocalAppContainer.current.repository
    var activities by remember { mutableStateOf<List<Activity>>(emptyList()) }
    var loading by remember { mutableStateOf(true) }

    LaunchedEffect(user.id) {
        activities = repo.getMyActivities(user.id)
        loading = false
    }

    val verified = activities.count { it.status == ActivityStatus.VERIFIED }
    val pending = activities.count { it.status != ActivityStatus.VERIFIED && it.status != ActivityStatus.DRAFT }
    val hours = activities.sumOf { (it.volunteerHours ?: 0.0) }.toInt()

    LazyColumn(
        Modifier.fillMaxSize().padding(padding),
        contentPadding = PaddingValues(20.dp),
        verticalArrangement = Arrangement.spacedBy(12.dp),
    ) {
        item {
            pk.org.gcm.android.ui.components.PhotoBanner(
                assetUri = pk.org.gcm.android.ui.assets.WebsiteAssets.HERO_RIVER,
                height = 168.dp,
            ) {
                Column(Modifier.align(Alignment.BottomStart).padding(20.dp)) {
                    Text("Assalam-o-Alaikum", color = Gold, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                    Text(user.fullName, color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 22.sp)
                    user.volunteerCode?.let {
                        Spacer(Modifier.height(4.dp))
                        Text("Volunteer code: $it", color = Color.White.copy(alpha = 0.85f), fontSize = 13.sp)
                    }
                }
            }
        }
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                StatCard("Verified", verified.toString(), Icons.Default.Verified, Modifier.weight(1f))
                StatCard("Pending", pending.toString(), Icons.Default.Notifications, Modifier.weight(1f))
                StatCard("Hours", hours.toString(), Icons.Default.Star, Modifier.weight(1f))
            }
        }
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                PrimaryButton("Submit activity", onSubmit, Modifier.weight(1f))
                PrimaryButton("My activities", onMyActivities, Modifier.weight(1f))
            }
        }
        item { SectionTitle("Recent", "Your latest submissions") }
        if (loading) {
            item {
                Box(Modifier.fillMaxWidth().padding(24.dp), contentAlignment = Alignment.Center) {
                    CircularProgressIndicator(color = Emerald)
                }
            }
        } else if (activities.isEmpty()) {
            item { EmptyState("No activities yet. Submit your first field report.") }
        } else {
            items(activities.take(5)) { ActivityCard(it) }
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
fun SubmitActivityScreen(
    padding: PaddingValues,
    user: User,
    onSubmitted: () -> Unit,
) {
    val repo = LocalAppContainer.current.repository
    val scope = rememberCoroutineScope()
    var categories by remember { mutableStateOf<List<Category>>(emptyList()) }
    var title by remember { mutableStateOf("") }
    var description by remember { mutableStateOf("") }
    var categoryId by remember { mutableStateOf<String?>(null) }
    var saving by remember { mutableStateOf(false) }
    var error by remember { mutableStateOf<String?>(null) }

    LaunchedEffect(Unit) {
        categories = repo.getCategories()
        categoryId = categories.firstOrNull()?.id
    }

    Column(
        Modifier
            .fillMaxSize()
            .padding(padding)
            .verticalScroll(rememberScrollState())
            .padding(20.dp),
    ) {
        SectionTitle("Field report", "Submit activity", "Coordinators will review photos, location and measurements.")
        Spacer(Modifier.height(16.dp))
        OutlinedTextField(title, { title = it }, label = { Text("Activity title") }, modifier = Modifier.fillMaxWidth())
        Spacer(Modifier.height(12.dp))
        Text("Category", fontWeight = FontWeight.SemiBold, color = Forest)
        Spacer(Modifier.height(8.dp))
        FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
            categories.forEach { cat ->
                FilterChip(
                    selected = categoryId == cat.id,
                    onClick = { categoryId = cat.id },
                    label = { Text(cat.name) },
                )
            }
        }
        Spacer(Modifier.height(12.dp))
        OutlinedTextField(
            description,
            { description = it },
            label = { Text("Description") },
            modifier = Modifier.fillMaxWidth().height(140.dp),
        )
        error?.let {
            Spacer(Modifier.height(8.dp))
            Text(it, color = Color(0xFFB3261E), fontSize = 13.sp)
        }
        Spacer(Modifier.height(16.dp))
        if (saving) {
            CircularProgressIndicator(color = Emerald)
        } else {
            PrimaryButton(
                "Submit for review",
                onClick = {
                    val cat = categoryId ?: return@PrimaryButton
                    if (title.isBlank() || description.isBlank()) {
                        error = "Title and description are required."
                        return@PrimaryButton
                    }
                    saving = true
                    scope.launch {
                        repo.submitActivityDraft(user.id, title.trim(), cat, description.trim())
                        saving = false
                        onSubmitted()
                    }
                },
                modifier = Modifier.fillMaxWidth(),
            )
        }
    }
}

@Composable
fun MyActivitiesScreen(padding: PaddingValues, user: User) {
    val repo = LocalAppContainer.current.repository
    var activities by remember { mutableStateOf<List<Activity>>(emptyList()) }
    LaunchedEffect(user.id) { activities = repo.getMyActivities(user.id) }

    LazyColumn(
        Modifier.fillMaxSize().padding(padding),
        contentPadding = PaddingValues(20.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        item { SectionTitle("Activities", "My submissions") }
        if (activities.isEmpty()) {
            item { EmptyState("No activities submitted yet.") }
        } else {
            items(activities) { ActivityCard(it) }
        }
    }
}

@Composable
fun MyCampaignsScreen(padding: PaddingValues, user: User) {
    val repo = LocalAppContainer.current.repository
    var campaigns by remember { mutableStateOf<List<Campaign>>(emptyList()) }
    LaunchedEffect(user.id) { campaigns = repo.getMyCampaigns(user.id) }

    LazyColumn(
        Modifier.fillMaxSize().padding(padding),
        contentPadding = PaddingValues(20.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        item { SectionTitle("Campaigns", "Programmes you joined") }
        items(campaigns) { c ->
            Card(Modifier.fillMaxWidth(), shape = RoundedCornerShape(16.dp), colors = CardDefaults.cardColors(Color.White)) {
                Column(Modifier.padding(16.dp)) {
                    Text(c.title, fontWeight = FontWeight.Bold, color = Forest)
                    Text(c.description, color = Color.Gray, fontSize = 13.sp)
                    Text("${c.registeredCount}/${c.targetParticipants} participants", color = Emerald, fontSize = 12.sp)
                }
            }
        }
        if (campaigns.isEmpty()) {
            item { EmptyState("No campaign registrations yet.") }
        }
    }
}

@Composable
fun NotificationsScreen(padding: PaddingValues, user: User) {
    val repo = LocalAppContainer.current.repository
    var items by remember { mutableStateOf<List<AppNotification>>(emptyList()) }
    LaunchedEffect(user.id) { items = repo.getNotifications(user.id) }

    LazyColumn(
        Modifier.fillMaxSize().padding(padding),
        contentPadding = PaddingValues(20.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp),
    ) {
        item { SectionTitle("Inbox", "Notifications") }
        if (items.isEmpty()) {
            item { EmptyState("No notifications.") }
        } else {
            items(items) { n ->
                Card(
                    Modifier.fillMaxWidth(),
                    colors = CardDefaults.cardColors(if (n.read) Color.White else Color(0xFFE8F5EE)),
                ) {
                    Column(Modifier.padding(14.dp)) {
                        Text(n.title, fontWeight = FontWeight.Bold, color = Forest)
                        Text(n.body, color = Color.Gray, fontSize = 13.sp)
                        Text(n.createdAt, color = Emerald, fontSize = 11.sp)
                    }
                }
            }
        }
    }
}

@Composable
fun AchievementsScreen(padding: PaddingValues, user: User) {
    val repo = LocalAppContainer.current.repository
    var items by remember { mutableStateOf<List<Achievement>>(emptyList()) }
    LaunchedEffect(user.id) { items = repo.getAchievements(user.id) }

    LazyColumn(
        Modifier.fillMaxSize().padding(padding),
        contentPadding = PaddingValues(20.dp),
        verticalArrangement = Arrangement.spacedBy(10.dp),
    ) {
        item { SectionTitle("Badges", "Achievements") }
        if (items.isEmpty()) {
            item { EmptyState("Complete verified activities to earn badges.") }
        } else {
            items(items) { a ->
                Card(Modifier.fillMaxWidth(), colors = CardDefaults.cardColors(Color.White)) {
                    Row(Modifier.padding(16.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                        StatCard(a.title, "✓", Icons.Default.Eco, Modifier.weight(0.4f))
                        Column(Modifier.weight(1f)) {
                            Text(a.title, fontWeight = FontWeight.Bold, color = Forest)
                            Text(a.description, color = Color.Gray, fontSize = 13.sp)
                            Text("Earned ${a.earnedAt}", color = Gold, fontSize = 11.sp)
                        }
                    }
                }
            }
        }
    }
}

@Composable
fun ProfileScreen(
    padding: PaddingValues,
    user: User,
    onLogout: () -> Unit,
) {
    Column(
        Modifier
            .fillMaxSize()
            .padding(padding)
            .verticalScroll(rememberScrollState())
            .padding(20.dp),
    ) {
        SectionTitle("Account", "Profile")
        Spacer(Modifier.height(16.dp))
        profileRow("Full name", user.fullName)
        profileRow("Email", user.email)
        user.phone?.let { profileRow("Phone", it) }
        profileRow("Role", user.role.label())
        user.volunteerCode?.let { profileRow("Volunteer code", it) }
        profileRow("Status", user.status.name.replace('_', ' '))
        Spacer(Modifier.height(24.dp))
        PrimaryButton("Sign out", onLogout, Modifier.fillMaxWidth())
    }
}

@Composable
private fun profileRow(label: String, value: String) {
    Card(
        Modifier.fillMaxWidth().padding(bottom = 8.dp),
        colors = CardDefaults.cardColors(Color.White),
        shape = RoundedCornerShape(12.dp),
    ) {
        Column(Modifier.padding(14.dp)) {
            Text(label.uppercase(), color = Emerald, fontSize = 10.sp, fontWeight = FontWeight.Bold)
            Text(value, color = Forest, fontWeight = FontWeight.SemiBold)
        }
    }
}