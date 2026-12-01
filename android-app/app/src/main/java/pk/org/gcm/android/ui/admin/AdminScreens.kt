package pk.org.gcm.android.ui.admin

import androidx.compose.foundation.layout.Arrangement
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
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Groups
import androidx.compose.material.icons.filled.PendingActions
import androidx.compose.material.icons.filled.Verified
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import pk.org.gcm.android.LocalAppContainer
import pk.org.gcm.android.data.model.Activity
import pk.org.gcm.android.data.model.ActivityStatus
import pk.org.gcm.android.data.model.PlatformStats
import pk.org.gcm.android.data.model.User
import pk.org.gcm.android.data.model.UserRole
import pk.org.gcm.android.data.model.label
import pk.org.gcm.android.ui.components.ActivityCard
import pk.org.gcm.android.ui.components.SectionTitle
import pk.org.gcm.android.ui.components.StatCard
import pk.org.gcm.android.ui.theme.Emerald
import pk.org.gcm.android.ui.theme.Forest

@Composable
fun AdminDashboardScreen(padding: PaddingValues, @Suppress("UNUSED_PARAMETER") user: User) {
    val repo = LocalAppContainer.current.repository
    var stats by remember { mutableStateOf<PlatformStats?>(null) }
    var review by remember { mutableStateOf<List<Activity>>(emptyList()) }
    LaunchedEffect(Unit) {
        stats = repo.getPlatformStats()
        review = repo.getActivitiesForReview()
    }
    LazyColumn(Modifier.fillMaxSize().padding(padding), contentPadding = PaddingValues(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
        item { SectionTitle("Administration", "Division overview") }
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                StatCard("Verified", "${stats?.verifiedActivities ?: 0}", Icons.Default.Verified, Modifier.weight(1f))
                StatCard("Queue", "${review.size}", Icons.Default.PendingActions, Modifier.weight(1f))
                StatCard("Volunteers", "${stats?.activeVolunteers ?: 0}", Icons.Default.Groups, Modifier.weight(1f))
            }
        }
        item { SectionTitle("Needs review", "Submitted activities awaiting verification") }
        items(review.take(10)) { ActivityCard(it, it.categoryName) }
    }
}

@Composable
fun VerificationScreen(padding: PaddingValues, @Suppress("UNUSED_PARAMETER") user: User) {
    val repo = LocalAppContainer.current.repository
    var items by remember { mutableStateOf<List<Activity>>(emptyList()) }
    LaunchedEffect(Unit) { items = repo.getActivitiesForReview() }
    LazyColumn(Modifier.fillMaxSize().padding(padding), contentPadding = PaddingValues(20.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        item { SectionTitle("Verification queue", "Review photographs, location and measurements") }
        items(items) { ActivityCard(it, it.categoryName) }
        if (items.isEmpty()) {
            item { Text("No activities waiting for review.", color = Color.Gray) }
        }
    }
}

@Composable
fun UsersScreen(padding: PaddingValues, @Suppress("UNUSED_PARAMETER") user: User) {
    val repo = LocalAppContainer.current.repository
    var users by remember { mutableStateOf<List<User>>(emptyList()) }
    LaunchedEffect(Unit) { users = repo.getUsers() }
    LazyColumn(Modifier.fillMaxSize().padding(padding), contentPadding = PaddingValues(20.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        item { SectionTitle("User management", "Platform accounts") }
        items(users) { u ->
            Card(Modifier.fillMaxWidth(), colors = CardDefaults.cardColors(Color.White)) {
                Column(Modifier.padding(14.dp)) {
                    Text(u.fullName, fontWeight = FontWeight.Bold, color = Forest)
                    Text(u.email, color = Color.Gray, fontSize = 13.sp)
                    Text("${u.role.label()} · ${u.status.name}", color = Emerald, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                }
            }
        }
    }
}

@Composable
fun VolunteersScreen(padding: PaddingValues, @Suppress("UNUSED_PARAMETER") user: User) {
    val repo = LocalAppContainer.current.repository
    var users by remember { mutableStateOf<List<User>>(emptyList()) }
    LaunchedEffect(Unit) { users = repo.getUsers().filter { it.role == UserRole.VOLUNTEER } }
    LazyColumn(Modifier.fillMaxSize().padding(padding), contentPadding = PaddingValues(20.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
        item { SectionTitle("Volunteers", "Community volunteers") }
        items(users) { u ->
            Card(Modifier.fillMaxWidth(), colors = CardDefaults.cardColors(Color.White)) {
                Column(Modifier.padding(14.dp)) {
                    Text(u.fullName, fontWeight = FontWeight.Bold, color = Forest)
                    Text(u.volunteerCode ?: "No code yet", color = Emerald, fontWeight = FontWeight.Bold)
                    Text(u.category ?: "Community Volunteer", color = Color.Gray, fontSize = 13.sp)
                }
            }
        }
    }
}

@Composable
fun SettingsScreen(padding: PaddingValues, @Suppress("UNUSED_PARAMETER") user: User) {
    val container = LocalAppContainer.current
    Column(Modifier.fillMaxSize().padding(padding).padding(20.dp)) {
        SectionTitle("System settings", "Platform configuration")
        Spacer(Modifier.height(12.dp))
        Card(Modifier.fillMaxWidth(), colors = CardDefaults.cardColors(Color.White)) {
            Column(Modifier.padding(16.dp)) {
                Text("Mode", fontWeight = FontWeight.Bold, color = Forest)
                Text(if (container.session.isDemoMode) "Demo data (Firebase fallback active)" else "Live Firebase", color = Color.Gray)
                Spacer(Modifier.height(8.dp))
                Text("Brand", fontWeight = FontWeight.Bold, color = Forest)
                Text("Clean & Green Malakand", color = Color.Gray)
                Spacer(Modifier.height(8.dp))
                Text("Contact", fontWeight = FontWeight.Bold, color = Forest)
                Text("info@gcm.org.pk", color = Color.Gray)
            }
        }
    }
}
