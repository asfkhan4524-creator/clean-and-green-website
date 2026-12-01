package pk.org.gcm.android.ui.publicscreens

import androidx.compose.foundation.background
import androidx.compose.foundation.border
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
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.itemsIndexed
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.AccessTime
import androidx.compose.material.icons.filled.CameraAlt
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.filled.Eco
import androidx.compose.material.icons.filled.Groups
import androidx.compose.material.icons.filled.LocationOn
import androidx.compose.material.icons.filled.Park
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Spa
import androidx.compose.material.icons.filled.Verified
import androidx.compose.material.icons.filled.VolunteerActivism
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import pk.org.gcm.android.LocalAppContainer
import pk.org.gcm.android.data.model.Activity
import pk.org.gcm.android.data.model.Campaign
import pk.org.gcm.android.data.model.GalleryItem
import pk.org.gcm.android.data.model.Pillar
import pk.org.gcm.android.data.model.PlatformStats
import pk.org.gcm.android.ui.assets.WebsiteAssets
import pk.org.gcm.android.ui.components.ActivityCard
import pk.org.gcm.android.ui.components.CampaignCard
import pk.org.gcm.android.ui.components.GalleryTile
import pk.org.gcm.android.ui.components.GlassStatChip
import pk.org.gcm.android.ui.components.GoldButton
import pk.org.gcm.android.ui.components.HeroBackground
import pk.org.gcm.android.ui.components.OutlineAction
import pk.org.gcm.android.ui.components.OutlineGlassButton
import pk.org.gcm.android.ui.components.PillarCard
import pk.org.gcm.android.ui.components.PremiumButton
import pk.org.gcm.android.ui.components.PrimaryButton
import pk.org.gcm.android.ui.components.SectionTitle
import pk.org.gcm.android.ui.components.StatCard
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.material3.Icon
import pk.org.gcm.android.ui.responsive.AdaptiveGridColumns
import pk.org.gcm.android.ui.responsive.GcmSpacing
import pk.org.gcm.android.ui.responsive.GcmWidthSizeClass
import pk.org.gcm.android.ui.responsive.LocalGcmWidthSizeClass
import pk.org.gcm.android.ui.responsive.gcmContentPadding
import pk.org.gcm.android.ui.theme.Emerald
import pk.org.gcm.android.ui.theme.Forest
import pk.org.gcm.android.ui.theme.Gold
import pk.org.gcm.android.ui.theme.Mint
import pk.org.gcm.android.ui.theme.Muted
import pk.org.gcm.android.ui.theme.MutedForeground
import pk.org.gcm.android.ui.theme.SecondarySurface

private fun fmt(n: Number): String {
    val v = n.toDouble()
    return when {
        v >= 1_000_000 -> String.format("%.1fM", v / 1_000_000.0)
        v >= 10_000 -> String.format("%.1fk", v / 1000.0)
        v % 1.0 == 0.0 -> "%,d".format(v.toLong())
        else -> "%,.1f".format(v)
    }
}

@Composable
fun HomeScreen(
    padding: PaddingValues,
    loggedIn: Boolean,
    onJoin: () -> Unit,
    onDashboard: () -> Unit,
    onSubmit: () -> Unit,
    onImpact: () -> Unit,
    onPillars: () -> Unit,
) {
    val repo = LocalAppContainer.current.repository
    var stats by remember { mutableStateOf<PlatformStats?>(null) }
    var pillars by remember { mutableStateOf<List<Pillar>>(emptyList()) }
    var activities by remember { mutableStateOf<List<Activity>>(emptyList()) }
    var campaigns by remember { mutableStateOf<List<Campaign>>(emptyList()) }
    var loading by remember { mutableStateOf(true) }

    LaunchedEffect(Unit) {
        stats = repo.getPlatformStats()
        pillars = repo.getPillars()
        activities = repo.getPublicActivities().take(6)
        campaigns = repo.getCampaigns().take(3)
        loading = false
    }

    LazyColumn(
        modifier = Modifier.fillMaxSize().padding(padding),
        contentPadding = PaddingValues(bottom = GcmSpacing.xxxl),
    ) {
        item {
            HeroBackground(
                assetUri = WebsiteAssets.HERO_VALLEY,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(if (LocalGcmWidthSizeClass.current == GcmWidthSizeClass.Compact) 480.dp else 520.dp),
            ) {
                Column(
                    Modifier
                        .fillMaxSize()
                        .gcmContentPadding()
                        .padding(vertical = GcmSpacing.xl),
                    verticalArrangement = Arrangement.Bottom,
                ) {
                    Row(
                        Modifier
                            .border(1.dp, Color.White.copy(alpha = 0.25f), RoundedCornerShape(50))
                            .background(Color.White.copy(alpha = 0.1f), RoundedCornerShape(50))
                            .padding(horizontal = 14.dp, vertical = 6.dp),
                        verticalAlignment = Alignment.CenterVertically,
                    ) {
                        Icon(Icons.Default.Eco, null, tint = Gold, modifier = Modifier.size(14.dp))
                        Spacer(Modifier.width(8.dp))
                        Text(
                            "MALAKAND DIVISION • KHYBER PAKHTUNKHWA",
                            color = Color.White,
                            fontSize = 10.sp,
                            fontWeight = FontWeight.Bold,
                            letterSpacing = 0.8.sp,
                        )
                    }
                    Spacer(Modifier.height(14.dp))
                    Text(
                        buildAnnotatedString {
                            append("Together for a ")
                            withStyle(SpanStyle(color = Mint, fontWeight = FontWeight.ExtraBold)) { append("Cleaner") }
                            append(", ")
                            withStyle(SpanStyle(color = Gold, fontWeight = FontWeight.ExtraBold)) { append("Greener") }
                            append(" Malakand")
                        },
                        color = Color.White,
                        fontSize = 28.sp,
                        fontWeight = FontWeight.ExtraBold,
                        lineHeight = 34.sp,
                    )
                    Spacer(Modifier.height(10.dp))
                    Text(
                        "Together for a Cleaner, Greener and Climate-Resilient Malakand — a community-driven platform where volunteers record, coordinators verify, and the Division measures real environmental progress.",
                        color = Color.White.copy(alpha = 0.85f),
                        fontSize = 14.sp,
                        lineHeight = 20.sp,
                    )
                    Spacer(Modifier.height(18.dp))
                    if (loggedIn) {
                        PremiumButton("Open my dashboard", onDashboard, Modifier.fillMaxWidth(), icon = Icons.AutoMirrored.Filled.ArrowForward)
                    } else {
                        PremiumButton("Join as a Volunteer", onJoin, Modifier.fillMaxWidth(), icon = Icons.Default.VolunteerActivism)
                    }
                    Spacer(Modifier.height(8.dp))
                    OutlineGlassButton(
                        if (loggedIn) "Submit Activity" else "Report an Activity",
                        onSubmit,
                        Modifier.fillMaxWidth(),
                        icon = Icons.Default.CameraAlt,
                    )
                    TextButton(onClick = onImpact) {
                        Text("Explore Our Progress", color = Color.White.copy(alpha = 0.9f), fontWeight = FontWeight.SemiBold)
                        Icon(Icons.AutoMirrored.Filled.ArrowForward, null, tint = Color.White, modifier = Modifier.padding(start = 4.dp).size(16.dp))
                    }
                    Spacer(Modifier.height(12.dp))
                    Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                        GlassStatChip("Verified activities", stats?.verifiedActivities?.let { fmt(it) } ?: "—", Icons.Default.Verified, Modifier.weight(1f))
                        GlassStatChip("Trees planted", stats?.treesPlanted?.let { fmt(it) } ?: "—", Icons.Default.Park, Modifier.weight(1f))
                        GlassStatChip("Volunteers", stats?.volunteers?.let { fmt(it) } ?: "—", Icons.Default.Groups, Modifier.weight(1f))
                    }
                }
            }
        }

        item {
            Column(Modifier.gcmContentPadding().padding(top = GcmSpacing.xxl)) {
                SectionTitle(
                    "Live environmental impact",
                    "Measured progress, verified by coordinators",
                    "Every figure below comes from verified field activities — photographs, locations and measurements reviewed before counting.",
                )
                Spacer(Modifier.height(16.dp))
                if (loading) {
                    Box(Modifier.fillMaxWidth().padding(24.dp), contentAlignment = Alignment.Center) {
                        CircularProgressIndicator(color = Emerald)
                    }
                } else {
                    val s = stats
                    Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            StatCard("Activities verified", fmt(s?.verifiedActivities ?: 0), Icons.Default.Verified, Modifier.weight(1f))
                            StatCard("Trees planted", fmt(s?.treesPlanted ?: 0), Icons.Default.Park, Modifier.weight(1f))
                        }
                        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            StatCard("Waste (kg)", fmt(s?.wasteCollectedKg ?: 0), Icons.Default.Delete, Modifier.weight(1f))
                            StatCard("Recycled (kg)", fmt(s?.wasteRecycledKg ?: 0), Icons.Default.Refresh, Modifier.weight(1f))
                        }
                        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            StatCard("Volunteer hours", fmt(s?.volunteerHours ?: 0), Icons.Default.AccessTime, Modifier.weight(1f))
                            StatCard("Localities", fmt(s?.localities ?: 0), Icons.Default.LocationOn, Modifier.weight(1f))
                        }
                    }
                }
            }
        }

        item {
            Column(
                Modifier
                    .padding(top = GcmSpacing.xxl)
                    .background(SecondarySurface.copy(alpha = 0.45f))
                    .gcmContentPadding()
                    .padding(vertical = GcmSpacing.xxl),
            ) {
                SectionTitle("Environmental pillars", "Three pillars, one mission", "The platform grows pillar by pillar — managed through the administrative dashboard.")
                Spacer(Modifier.height(14.dp))
                pillars.forEach { p ->
                    PillarCard(p)
                    Spacer(Modifier.height(12.dp))
                }
                OutlineAction("Explore all pillars", onPillars, Modifier.fillMaxWidth())
            }
        }

        item {
            Column(Modifier.gcmContentPadding().padding(top = GcmSpacing.xl)) {
                SectionTitle("From the field", "Recently verified activities")
                Spacer(Modifier.height(12.dp))
            }
        }
        items(activities) { a ->
            Box(Modifier.gcmContentPadding().padding(bottom = 10.dp)) { ActivityCard(a) }
        }

        item {
            Column(Modifier.gcmContentPadding().padding(vertical = GcmSpacing.xl)) {
                SectionTitle("Campaigns", "Join active programmes")
                Spacer(Modifier.height(12.dp))
                campaigns.forEach { c ->
                    CampaignCard(c)
                    Spacer(Modifier.height(12.dp))
                }
            }
        }
    }
}

@Composable
fun AboutScreen(padding: PaddingValues) {
    val principles = listOf(
        "Community ownership" to "Volunteers, students, teachers and local institutions lead every activity.",
        "Verified transparency" to "No claim counts until a local coordinator verifies photographs, location and measurements.",
        "Nature-based solutions" to "Plantation, water harvesting, cleanliness and recycling restore the local environment.",
        "Data-driven governance" to "Dashboards, maps and reports turn field work into evidence administrators can act on.",
        "Inclusivity" to "Open to every citizen across all districts of the Division.",
        "Sustainability" to "Follow-up tracking of surviving trees and recycled waste builds lasting habits.",
    )
    Column(
        Modifier
            .fillMaxSize()
            .padding(padding)
            .verticalScroll(rememberScrollState())
            .gcmContentPadding()
            .padding(vertical = GcmSpacing.lg),
    ) {
        pk.org.gcm.android.ui.components.PhotoBanner(WebsiteAssets.NATURE_MIST, 180.dp) {
            Column(Modifier.align(Alignment.BottomStart).padding(16.dp)) {
                Text("ABOUT THE INITIATIVE", color = Gold, fontWeight = FontWeight.Bold, fontSize = 11.sp, letterSpacing = 1.sp)
                Text("Clean & Green Malakand", color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 22.sp)
            }
        }
        Spacer(Modifier.height(16.dp))
        SectionTitle(
            "Our story",
            "A community platform for verified environmental action",
            "Record, verify and measure environmental action across Malakand Division — cleanliness, waste management, tree plantation and climate resilience.",
        )
        Spacer(Modifier.height(16.dp))
        principles.forEach { (t, d) ->
            Card(
                Modifier.fillMaxWidth().padding(bottom = 10.dp),
                shape = RoundedCornerShape(16.dp),
                colors = CardDefaults.cardColors(Color.White),
                border = androidx.compose.foundation.BorderStroke(1.dp, pk.org.gcm.android.ui.theme.Border),
            ) {
                Column(Modifier.padding(16.dp)) {
                    Text(t, fontWeight = FontWeight.Bold, color = Forest)
                    Spacer(Modifier.height(4.dp))
                    Text(d, color = MutedForeground, fontSize = 13.sp)
                }
            }
        }
    }
}

@Composable
fun PillarsScreen(padding: PaddingValues) {
    val repo = LocalAppContainer.current.repository
    var pillars by remember { mutableStateOf<List<Pillar>>(emptyList()) }
    LaunchedEffect(Unit) { pillars = repo.getPillars() }
    LazyColumn(
        Modifier.fillMaxSize().padding(padding),
        contentPadding = PaddingValues(bottom = GcmSpacing.xxxl),
    ) {
        item {
            Column(Modifier.gcmContentPadding().padding(top = GcmSpacing.lg)) {
                SectionTitle(
                    "Environmental pillars",
                    "Three pillars, one mission",
                    "Organized environmental work across Clean & Green, Water, and Carbon programmes.",
                )
                Spacer(Modifier.height(14.dp))
            }
        }
        items(pillars) { p ->
            Box(Modifier.gcmContentPadding().padding(bottom = 12.dp)) { PillarCard(p) }
        }
        item {
            Box(
                Modifier
                    .padding(top = GcmSpacing.lg)
                    .fillMaxWidth()
                    .background(Forest)
                    .gcmContentPadding()
                    .padding(vertical = GcmSpacing.xxl),
            ) {
                Column {
                    Text("Record your work under a pillar", color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 20.sp)
                    Spacer(Modifier.height(8.dp))
                    Text("Volunteers submit activities that coordinators verify before they count.", color = Color.White.copy(alpha = 0.85f), fontSize = 13.sp)
                    Spacer(Modifier.height(14.dp))
                    GoldButton("Join as a Volunteer", {}, Modifier.fillMaxWidth())
                }
            }
        }
    }
}

@Composable
fun ActivitiesScreen(padding: PaddingValues) {
    val repo = LocalAppContainer.current.repository
    var items by remember { mutableStateOf<List<Activity>>(emptyList()) }
    LaunchedEffect(Unit) { items = repo.getPublicActivities() }
    LazyColumn(
        Modifier.fillMaxSize().padding(padding),
        contentPadding = PaddingValues(bottom = GcmSpacing.xxxl),
    ) {
        item {
            Column(Modifier.gcmContentPadding().padding(top = GcmSpacing.lg, bottom = GcmSpacing.md)) {
                SectionTitle("Verified activities", "From communities across Malakand")
            }
        }
        items(items) { a ->
            Box(Modifier.gcmContentPadding().padding(bottom = 10.dp)) { ActivityCard(a) }
        }
    }
}

@Composable
fun MapScreen(padding: PaddingValues) {
    val repo = LocalAppContainer.current.repository
    var items by remember { mutableStateOf<List<Activity>>(emptyList()) }
    LaunchedEffect(Unit) { items = repo.getPublicActivities().filter { it.lat != null && it.lng != null } }
    LazyColumn(
        Modifier.fillMaxSize().padding(padding),
        contentPadding = PaddingValues(bottom = GcmSpacing.xxxl),
    ) {
        item {
            Column(Modifier.gcmContentPadding().padding(top = GcmSpacing.lg, bottom = GcmSpacing.md)) {
                SectionTitle(
                    "Activity map",
                    "Verified locations across the Division",
                    "GPS pins from verified activities. Full interactive map uses coordinator-reviewed coordinates.",
                )
            }
        }
        items(items) { a ->
            Card(
                Modifier.gcmContentPadding().padding(bottom = 10.dp).fillMaxWidth(),
                shape = RoundedCornerShape(14.dp),
                colors = CardDefaults.cardColors(Color.White),
                border = androidx.compose.foundation.BorderStroke(1.dp, pk.org.gcm.android.ui.theme.Border),
            ) {
                Column(Modifier.padding(16.dp)) {
                    Text(a.title, fontWeight = FontWeight.Bold, color = Forest)
                    Text("%.5f, %.5f".format(a.lat, a.lng), color = Emerald, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                    Text("${a.tehsilName} · ${a.ucName}", color = MutedForeground, fontSize = 12.sp)
                }
            }
        }
    }
}

@Composable
fun CampaignsScreen(padding: PaddingValues) {
    val repo = LocalAppContainer.current.repository
    var items by remember { mutableStateOf<List<Campaign>>(emptyList()) }
    LaunchedEffect(Unit) { items = repo.getCampaigns() }
    LazyColumn(
        Modifier.fillMaxSize().padding(padding),
        contentPadding = PaddingValues(bottom = GcmSpacing.xxxl),
    ) {
        item {
            Column(Modifier.gcmContentPadding().padding(top = GcmSpacing.lg, bottom = GcmSpacing.md)) {
                SectionTitle("Campaigns", "Join environmental programmes")
            }
        }
        items(items) { c ->
            Box(Modifier.gcmContentPadding().padding(bottom = 12.dp)) { CampaignCard(c) }
        }
    }
}

@Composable
fun ImpactScreen(padding: PaddingValues) {
    val repo = LocalAppContainer.current.repository
    var stats by remember { mutableStateOf<PlatformStats?>(null) }
    LaunchedEffect(Unit) { stats = repo.getPlatformStats() }
    val s = stats
    Column(
        Modifier
            .fillMaxSize()
            .padding(padding)
            .verticalScroll(rememberScrollState())
            .gcmContentPadding()
            .padding(vertical = GcmSpacing.lg),
    ) {
        SectionTitle("Impact & Statistics", "Official verified figures only")
        Spacer(Modifier.height(16.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            StatCard("Verified", fmt(s?.verifiedActivities ?: 0), Icons.Default.Verified, Modifier.weight(1f))
            StatCard("Trees", fmt(s?.treesPlanted ?: 0), Icons.Default.Spa, Modifier.weight(1f))
        }
        Spacer(Modifier.height(10.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            StatCard("Waste kg", fmt(s?.wasteCollectedKg ?: 0), Icons.Default.Delete, Modifier.weight(1f))
            StatCard("Recycled", fmt(s?.wasteRecycledKg ?: 0), Icons.Default.Refresh, Modifier.weight(1f))
        }
        Spacer(Modifier.height(10.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            StatCard("Hours", fmt(s?.volunteerHours ?: 0), Icons.Default.AccessTime, Modifier.weight(1f))
            StatCard("Volunteers", fmt(s?.volunteers ?: 0), Icons.Default.Groups, Modifier.weight(1f))
        }
        Spacer(Modifier.height(16.dp))
        Text(
            "Official statistics include verified activities only — unverified records never count.",
            color = MutedForeground,
            fontSize = 12.sp,
        )
    }
}

@Composable
fun GalleryScreen(padding: PaddingValues) {
    val repo = LocalAppContainer.current.repository
    var items by remember { mutableStateOf<List<GalleryItem>>(emptyList()) }
    val cols = AdaptiveGridColumns(compact = 1, medium = 2, expanded = 3)
    LaunchedEffect(Unit) { items = repo.getGallery() }
    Column(Modifier.fillMaxSize().padding(padding)) {
        Column(Modifier.gcmContentPadding().padding(top = GcmSpacing.lg, bottom = GcmSpacing.md)) {
            SectionTitle("Gallery", "Moments from verified field work")
        }
        LazyVerticalGrid(
            columns = GridCells.Fixed(cols),
            contentPadding = PaddingValues(
                start = GcmSpacing.lg,
                end = GcmSpacing.lg,
                bottom = GcmSpacing.xxxl,
            ),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
            modifier = Modifier.fillMaxSize(),
        ) {
            itemsIndexed(items) { index, g ->
                GalleryTile(g.title, g.caption, WebsiteAssets.galleryFor(index))
            }
        }
    }
}

@Composable
fun ContactScreen(padding: PaddingValues) {
    var name by remember { mutableStateOf("") }
    var email by remember { mutableStateOf("") }
    var subject by remember { mutableStateOf("") }
    var message by remember { mutableStateOf("") }
    var sent by remember { mutableStateOf(false) }
    val faqs = listOf(
        "How do I volunteer?" to "Open Join as Volunteer, complete registration, and wait for administrator approval.",
        "How are activities verified?" to "Local coordinators review photos, location and measurements before public counting.",
        "Do I need GPS?" to "Optional but recommended. District, tehsil and union council are required.",
    )
    Column(
        Modifier
            .fillMaxSize()
            .padding(padding)
            .verticalScroll(rememberScrollState())
            .gcmContentPadding()
            .padding(vertical = GcmSpacing.lg),
    ) {
        SectionTitle("Contact", "We are here to help", "Email info@gcm.org.pk · Malakand Division, Khyber Pakhtunkhwa")
        Spacer(Modifier.height(16.dp))
        OutlinedTextField(name, { name = it }, label = { Text("Name") }, modifier = Modifier.fillMaxWidth())
        Spacer(Modifier.height(8.dp))
        OutlinedTextField(email, { email = it }, label = { Text("Email") }, modifier = Modifier.fillMaxWidth())
        Spacer(Modifier.height(8.dp))
        OutlinedTextField(subject, { subject = it }, label = { Text("Subject") }, modifier = Modifier.fillMaxWidth())
        Spacer(Modifier.height(8.dp))
        OutlinedTextField(message, { message = it }, label = { Text("Message") }, modifier = Modifier.fillMaxWidth().height(120.dp))
        Spacer(Modifier.height(12.dp))
        PrimaryButton(if (sent) "Message saved" else "Send message", {
            if (name.isNotBlank() && email.isNotBlank() && message.isNotBlank()) sent = true
        }, Modifier.fillMaxWidth())
        Spacer(Modifier.height(24.dp))
        Text("FAQ", fontWeight = FontWeight.Bold, color = Forest, fontSize = 18.sp)
        Spacer(Modifier.height(8.dp))
        faqs.forEach { (q, a) ->
            Card(
                Modifier.fillMaxWidth().padding(bottom = 8.dp),
                colors = CardDefaults.cardColors(Muted),
                shape = RoundedCornerShape(14.dp),
            ) {
                Column(Modifier.padding(14.dp)) {
                    Text(q, fontWeight = FontWeight.Bold, color = Forest)
                    Text(a, color = MutedForeground, fontSize = 13.sp)
                }
            }
        }
    }
}
