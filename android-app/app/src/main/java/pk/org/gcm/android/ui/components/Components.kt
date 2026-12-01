package pk.org.gcm.android.ui.components

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Eco
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.compose.AsyncImage
import pk.org.gcm.android.R
import pk.org.gcm.android.data.model.Activity
import pk.org.gcm.android.data.model.ActivityStatus
import pk.org.gcm.android.data.model.Campaign
import pk.org.gcm.android.data.model.Pillar
import pk.org.gcm.android.data.model.label
import pk.org.gcm.android.ui.assets.WebsiteAssets
import pk.org.gcm.android.ui.theme.Border
import pk.org.gcm.android.ui.theme.CardWhite
import pk.org.gcm.android.ui.theme.Emerald
import pk.org.gcm.android.ui.theme.Forest
import pk.org.gcm.android.ui.theme.ForestForeground
import pk.org.gcm.android.ui.theme.GlassWhite
import pk.org.gcm.android.ui.theme.Gold
import pk.org.gcm.android.ui.theme.GoldForeground
import pk.org.gcm.android.ui.theme.HeroScrimBottom
import pk.org.gcm.android.ui.theme.HeroScrimTop
import pk.org.gcm.android.ui.theme.Muted
import pk.org.gcm.android.ui.theme.MutedForeground
import pk.org.gcm.android.ui.theme.SecondarySurface

@Composable
fun AnnouncementBar(text: String = "Together for a Cleaner, Greener and Climate-Resilient Malakand") {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .background(Forest)
            .padding(horizontal = 16.dp, vertical = 8.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.Center,
    ) {
        Icon(Icons.Default.Eco, contentDescription = null, tint = Gold, modifier = Modifier.size(14.dp))
        Spacer(Modifier.width(8.dp))
        Text(
            text,
            color = ForestForeground,
            fontSize = 11.sp,
            fontWeight = FontWeight.Medium,
            maxLines = 1,
            overflow = TextOverflow.Ellipsis,
            modifier = Modifier.weight(1f, fill = false),
        )
    }
}

@Composable
fun BrandMarkChip(modifier: Modifier = Modifier, size: Int = 40) {
    Box(
        modifier = modifier
            .size(size.dp)
            .clip(RoundedCornerShape(13.dp))
            .background(Brush.linearGradient(listOf(Color(0xFF12A878), Forest)))
            .border(1.dp, Color.White.copy(alpha = 0.3f), RoundedCornerShape(13.dp)),
        contentAlignment = Alignment.Center,
    ) {
        Icon(
            painter = painterResource(R.drawable.ic_brand_mark),
            contentDescription = "Clean & Green Malakand",
            tint = Color.Unspecified,
            modifier = Modifier.size((size * 0.7f).dp),
        )
    }
}

@Composable
fun BrandHeader(subtitle: String? = "Environmental Action Platform") {
    Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth()) {
        BrandMarkChip()
        Spacer(Modifier.width(10.dp))
        Column(Modifier.weight(1f)) {
            Text(
                "Clean & Green Malakand",
                fontWeight = FontWeight.Bold,
                color = Forest,
                fontSize = 15.sp,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis,
            )
            if (subtitle != null) {
                Text(
                    subtitle.uppercase(),
                    fontSize = 9.sp,
                    fontWeight = FontWeight.Bold,
                    color = MutedForeground,
                    letterSpacing = 1.sp,
                    maxLines = 1,
                    overflow = TextOverflow.Ellipsis,
                )
            }
        }
    }
}

@Composable
fun HeroBackground(
    assetUri: String,
    modifier: Modifier = Modifier,
    content: @Composable () -> Unit,
) {
    Box(modifier = modifier.clip(RoundedCornerShape(0.dp))) {
        AsyncImage(
            model = assetUri,
            contentDescription = null,
            modifier = Modifier.fillMaxSize(),
            contentScale = ContentScale.Crop,
        )
        Box(
            Modifier
                .fillMaxSize()
                .background(
                    Brush.verticalGradient(
                        listOf(HeroScrimTop, Color(0x59061B14), HeroScrimBottom),
                    ),
                ),
        )
        content()
    }
}

@Composable
fun GlassStatChip(
    label: String,
    value: String,
    icon: ImageVector,
    modifier: Modifier = Modifier,
) {
    Column(
        modifier = modifier
            .clip(RoundedCornerShape(12.dp))
            .background(GlassWhite)
            .border(1.dp, Color.White.copy(alpha = 0.15f), RoundedCornerShape(12.dp))
            .padding(12.dp),
    ) {
        Icon(icon, null, tint = Gold, modifier = Modifier.size(16.dp))
        Spacer(Modifier.height(6.dp))
        Text(value, color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 20.sp)
        Text(label, color = Color.White.copy(alpha = 0.7f), fontSize = 11.sp, fontWeight = FontWeight.Medium, maxLines = 1, overflow = TextOverflow.Ellipsis)
    }
}

@Composable
fun SectionTitle(eyebrow: String, title: String, description: String? = null) {
    Column(Modifier.fillMaxWidth()) {
        Text(
            eyebrow.uppercase(),
            color = Emerald,
            fontSize = 11.sp,
            fontWeight = FontWeight.Bold,
            letterSpacing = 1.2.sp,
        )
        Spacer(Modifier.height(6.dp))
        Text(title, style = MaterialTheme.typography.headlineSmall, fontWeight = FontWeight.ExtraBold, color = Forest)
        if (description != null) {
            Spacer(Modifier.height(8.dp))
            Text(description, style = MaterialTheme.typography.bodyMedium, color = MutedForeground)
        }
    }
}

@Composable
fun StatCard(label: String, value: String, icon: ImageVector, modifier: Modifier = Modifier) {
    Card(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = CardWhite),
        elevation = CardDefaults.cardElevation(2.dp),
        border = androidx.compose.foundation.BorderStroke(1.dp, Border),
    ) {
        Column(Modifier.padding(16.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Box(
                Modifier
                    .clip(RoundedCornerShape(12.dp))
                    .background(
                        Brush.verticalGradient(listOf(Color.White, SecondarySurface.copy(alpha = 0.7f))),
                    )
                    .border(1.dp, Border.copy(alpha = 0.5f), RoundedCornerShape(12.dp))
                    .padding(8.dp),
            ) {
                Icon(icon, null, tint = Emerald, modifier = Modifier.size(20.dp))
            }
            Spacer(Modifier.height(10.dp))
            Text(value, fontWeight = FontWeight.ExtraBold, fontSize = 22.sp, color = Forest)
            Text(label, fontSize = 11.sp, fontWeight = FontWeight.SemiBold, color = MutedForeground, maxLines = 2)
        }
    }
}

@Composable
fun PillarCard(pillar: Pillar, onClick: (() -> Unit)? = null) {
    Card(
        modifier = Modifier
            .fillMaxWidth()
            .then(if (onClick != null) Modifier.clickable(onClick = onClick) else Modifier),
        shape = RoundedCornerShape(18.dp),
        colors = CardDefaults.cardColors(containerColor = CardWhite),
        elevation = CardDefaults.cardElevation(2.dp),
        border = androidx.compose.foundation.BorderStroke(1.dp, Border),
    ) {
        Column {
            Box(
                Modifier
                    .fillMaxWidth()
                    .height(6.dp)
                    .background(Color(android.graphics.Color.parseColor(pillar.color))),
            )
            Column(Modifier.padding(18.dp)) {
                AsyncImage(
                    model = WebsiteAssets.pillarIcon(pillar.key),
                    contentDescription = pillar.title,
                    modifier = Modifier
                        .size(64.dp)
                        .clip(RoundedCornerShape(16.dp))
                        .background(Muted),
                    contentScale = ContentScale.Fit,
                )
                Spacer(Modifier.height(12.dp))
                Text(pillar.title, fontWeight = FontWeight.ExtraBold, fontSize = 17.sp, color = Forest)
                Spacer(Modifier.height(6.dp))
                Text(pillar.description, fontSize = 13.sp, color = MutedForeground, lineHeight = 18.sp)
            }
        }
    }
}

@Composable
fun StatusChip(status: ActivityStatus) {
    val (bg, fg) = when (status) {
        ActivityStatus.VERIFIED -> Color(0xFFE6F6EE) to Emerald
        ActivityStatus.SUBMITTED, ActivityStatus.UNDER_REVIEW -> Color(0xFFFFF6E0) to Color(0xFF9A6B00)
        ActivityStatus.REJECTED -> Color(0xFFFDECEC) to Color(0xFFB3261E)
        ActivityStatus.CORRECTION -> Color(0xFFFFF0E6) to Color(0xFFC05600)
        ActivityStatus.DRAFT -> Muted to MutedForeground
    }
    Surface(color = bg, shape = RoundedCornerShape(50)) {
        Text(
            status.label(),
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp),
            color = fg,
            fontSize = 11.sp,
            fontWeight = FontWeight.Bold,
        )
    }
}

@Composable
fun ActivityCard(activity: Activity, categoryName: String? = null) {
    Card(
        modifier = Modifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = CardWhite),
        elevation = CardDefaults.cardElevation(1.dp),
        border = androidx.compose.foundation.BorderStroke(1.dp, Border),
    ) {
        Column {
            AsyncImage(
                model = WebsiteAssets.campaignBanner(activity.title),
                contentDescription = null,
                modifier = Modifier
                    .fillMaxWidth()
                    .height(120.dp),
                contentScale = ContentScale.Crop,
            )
            Column(Modifier.padding(16.dp)) {
                Row(
                    Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.SpaceBetween,
                    verticalAlignment = Alignment.CenterVertically,
                ) {
                    Text(activity.code, fontSize = 11.sp, fontWeight = FontWeight.Bold, color = Emerald)
                    StatusChip(activity.status)
                }
                Spacer(Modifier.height(8.dp))
                Text(activity.title, fontWeight = FontWeight.Bold, fontSize = 16.sp, color = Forest)
                Text(categoryName ?: activity.categoryName, fontSize = 12.sp, color = MutedForeground)
                Spacer(Modifier.height(8.dp))
                Text(activity.description, fontSize = 13.sp, color = MutedForeground, maxLines = 2, overflow = TextOverflow.Ellipsis)
                Spacer(Modifier.height(8.dp))
                Text("${activity.tehsilName} • ${activity.dateIso}", fontSize = 12.sp, color = MutedForeground)
            }
        }
    }
}

@Composable
fun CampaignCard(campaign: Campaign, modifier: Modifier = Modifier) {
    Card(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        colors = CardDefaults.cardColors(containerColor = CardWhite),
        elevation = CardDefaults.cardElevation(2.dp),
        border = androidx.compose.foundation.BorderStroke(1.dp, Border),
    ) {
        Column {
            Box {
                AsyncImage(
                    model = WebsiteAssets.campaignBanner(campaign.title),
                    contentDescription = null,
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(140.dp),
                    contentScale = ContentScale.Crop,
                )
                Box(
                    Modifier
                        .matchParentSize()
                        .background(Brush.verticalGradient(listOf(Color.Transparent, Forest.copy(alpha = 0.75f)))),
                )
                Text(
                    campaign.status,
                    modifier = Modifier
                        .align(Alignment.TopEnd)
                        .padding(12.dp)
                        .background(Gold, RoundedCornerShape(50))
                        .padding(horizontal = 10.dp, vertical = 4.dp),
                    color = GoldForeground,
                    fontSize = 10.sp,
                    fontWeight = FontWeight.Bold,
                )
            }
            Column(Modifier.padding(16.dp)) {
                Text(campaign.title, fontWeight = FontWeight.Bold, color = Forest, fontSize = 16.sp)
                Spacer(Modifier.height(4.dp))
                Text(campaign.description, color = MutedForeground, fontSize = 13.sp, maxLines = 2, overflow = TextOverflow.Ellipsis)
                Spacer(Modifier.height(8.dp))
                Text(
                    "${campaign.startDate} → ${campaign.endDate ?: "ongoing"} · ${campaign.registeredCount}/${campaign.targetParticipants}",
                    fontSize = 12.sp,
                    color = Emerald,
                    fontWeight = FontWeight.SemiBold,
                )
            }
        }
    }
}

@Composable
fun GalleryTile(title: String, caption: String, imageUri: String, modifier: Modifier = Modifier) {
    Card(
        modifier = modifier.fillMaxWidth(),
        shape = RoundedCornerShape(16.dp),
        elevation = CardDefaults.cardElevation(2.dp),
    ) {
        Box {
            AsyncImage(
                model = imageUri,
                contentDescription = title,
                modifier = Modifier
                    .fillMaxWidth()
                    .aspectRatio(4f / 3f),
                contentScale = ContentScale.Crop,
            )
            Box(
                Modifier
                    .matchParentSize()
                    .background(Brush.verticalGradient(listOf(Color.Transparent, Color.Black.copy(alpha = 0.65f)))),
            )
            Column(Modifier.align(Alignment.BottomStart).padding(14.dp)) {
                Text(title, color = Color.White, fontWeight = FontWeight.Bold)
                Text(caption, color = Color.White.copy(alpha = 0.85f), fontSize = 12.sp)
            }
        }
    }
}

@Composable
fun PremiumButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
    icon: ImageVector? = null,
) {
    Button(
        onClick = onClick,
        enabled = enabled,
        modifier = modifier.height(48.dp),
        shape = RoundedCornerShape(50),
        colors = ButtonDefaults.buttonColors(
            containerColor = Forest,
            contentColor = ForestForeground,
            disabledContainerColor = Forest.copy(alpha = 0.4f),
        ),
        elevation = ButtonDefaults.buttonElevation(defaultElevation = 4.dp),
    ) {
        if (icon != null) {
            Icon(icon, null, modifier = Modifier.size(18.dp))
            Spacer(Modifier.width(8.dp))
        }
        Text(text, fontWeight = FontWeight.Bold)
    }
}

@Composable
fun PrimaryButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    enabled: Boolean = true,
) = PremiumButton(text, onClick, modifier, enabled)

@Composable
fun GoldButton(text: String, onClick: () -> Unit, modifier: Modifier = Modifier) {
    Button(
        onClick = onClick,
        modifier = modifier.height(48.dp),
        shape = RoundedCornerShape(50),
        colors = ButtonDefaults.buttonColors(containerColor = Gold, contentColor = GoldForeground),
    ) {
        Text(text, fontWeight = FontWeight.Bold)
    }
}

@Composable
fun OutlineGlassButton(text: String, onClick: () -> Unit, modifier: Modifier = Modifier, icon: ImageVector? = null) {
    OutlinedButton(
        onClick = onClick,
        modifier = modifier.height(48.dp),
        shape = RoundedCornerShape(50),
        colors = ButtonDefaults.outlinedButtonColors(contentColor = Color.White),
        border = androidx.compose.foundation.BorderStroke(1.dp, Color.White.copy(alpha = 0.4f)),
    ) {
        if (icon != null) {
            Icon(icon, null, tint = Color.White, modifier = Modifier.size(18.dp))
            Spacer(Modifier.width(8.dp))
        }
        Text(text, fontWeight = FontWeight.SemiBold, color = Color.White)
    }
}

@Composable
fun OutlineAction(text: String, onClick: () -> Unit, modifier: Modifier = Modifier) {
    OutlinedButton(
        onClick = onClick,
        modifier = modifier.height(48.dp),
        shape = RoundedCornerShape(50),
        border = androidx.compose.foundation.BorderStroke(1.dp, Border),
        colors = ButtonDefaults.outlinedButtonColors(contentColor = Forest),
    ) {
        Text(text, fontWeight = FontWeight.SemiBold, color = Forest)
    }
}

@Composable
fun EmptyState(message: String) {
    Box(Modifier.fillMaxWidth().padding(32.dp), contentAlignment = Alignment.Center) {
        Text(message, color = MutedForeground)
    }
}

@Composable
fun PhotoBanner(assetUri: String, height: Dp = 160.dp, content: @Composable BoxScope.() -> Unit = {}) {
    Box(
        Modifier
            .fillMaxWidth()
            .height(height)
            .clip(RoundedCornerShape(16.dp)),
    ) {
        AsyncImage(
            model = assetUri,
            contentDescription = null,
            modifier = Modifier.fillMaxSize(),
            contentScale = ContentScale.Crop,
        )
        Box(
            Modifier
                .fillMaxSize()
                .background(Brush.verticalGradient(listOf(Color.Transparent, Forest.copy(alpha = 0.7f)))),
        )
        content()
    }
}

// For BoxScope receiver on PhotoBanner
typealias BoxScope = androidx.compose.foundation.layout.BoxScope
