package pk.org.gcm.android.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val LightColors = lightColorScheme(
    primary = Forest,
    onPrimary = Color.White,
    primaryContainer = Emerald,
    onPrimaryContainer = Color.White,
    secondary = Emerald,
    onSecondary = Color.White,
    secondaryContainer = Secondary,
    onSecondaryContainer = Forest,
    tertiary = Gold,
    onTertiary = GoldForeground,
    background = BackgroundLight,
    onBackground = Foreground,
    surface = CardWhite,
    onSurface = Foreground,
    surfaceVariant = Muted,
    onSurfaceVariant = MutedFg,
    outline = Border,
    outlineVariant = Border,
    error = Destructive,
    onError = Color.White,
)

private val DarkColors = darkColorScheme(
    primary = MintHighlight,
    onPrimary = Forest,
    primaryContainer = Forest,
    onPrimaryContainer = Color.White,
    secondary = Emerald,
    onSecondary = Color.White,
    tertiary = Gold,
    onTertiary = GoldForeground,
    background = Color(0xFF0F1A16),
    onBackground = Color(0xFFE8F0EB),
    surface = Color(0xFF152420),
    onSurface = Color(0xFFE8F0EB),
)

@Composable
fun GcmTheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit,
) {
    val colors = if (darkTheme) DarkColors else LightColors
    MaterialTheme(
        colorScheme = colors,
        typography = GcmTypography,
        content = content,
    )
}