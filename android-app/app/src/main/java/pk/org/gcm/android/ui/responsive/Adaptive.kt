package pk.org.gcm.android.ui.responsive

import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxWithConstraints
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.asPaddingValues
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.ime
import androidx.compose.foundation.layout.navigationBars
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.union
import androidx.compose.foundation.layout.widthIn
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.compositionLocalOf
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.composed
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp

/** Compact &lt;600dp, Medium &lt;840dp, else Expanded */
enum class GcmWidthSizeClass {
    Compact,
    Medium,
    Expanded,
}

val LocalGcmWidthSizeClass = compositionLocalOf { GcmWidthSizeClass.Compact }

object GcmSpacing {
    val xs = 4.dp
    val sm = 8.dp
    val md = 12.dp
    val lg = 16.dp
    val xl = 20.dp
    val xxl = 24.dp
    val xxxl = 32.dp
}

fun widthSizeClass(maxWidthDp: Dp): GcmWidthSizeClass = when {
    maxWidthDp < 600.dp -> GcmWidthSizeClass.Compact
    maxWidthDp < 840.dp -> GcmWidthSizeClass.Medium
    else -> GcmWidthSizeClass.Expanded
}

@Composable
fun GcmAdaptiveScope(content: @Composable () -> Unit) {
    BoxWithConstraints(Modifier.fillMaxWidth()) {
        val sizeClass = widthSizeClass(maxWidth)
        CompositionLocalProvider(LocalGcmWidthSizeClass provides sizeClass) {
            content()
        }
    }
}

@Composable
fun rememberContentMaxWidth(): Dp {
    val cls = LocalGcmWidthSizeClass.current
    return remember(cls) {
        when (cls) {
            GcmWidthSizeClass.Compact -> Dp.Infinity
            else -> 720.dp
        }
    }
}

@Composable
fun AdaptiveGridColumns(compact: Int = 1, medium: Int = 2, expanded: Int = 3): Int =
    when (LocalGcmWidthSizeClass.current) {
        GcmWidthSizeClass.Compact -> compact
        GcmWidthSizeClass.Medium -> medium
        GcmWidthSizeClass.Expanded -> expanded
    }

fun Modifier.gcmContentPadding(): Modifier = composed {
    val horizontal = when (LocalGcmWidthSizeClass.current) {
        GcmWidthSizeClass.Compact -> GcmSpacing.lg
        GcmWidthSizeClass.Medium -> GcmSpacing.xxl
        GcmWidthSizeClass.Expanded -> GcmSpacing.xxxl
    }
    padding(horizontal = horizontal)
}

@Composable
fun GcmReadableColumn(
    modifier: Modifier = Modifier,
    horizontalAlignment: Alignment.Horizontal = Alignment.Start,
    content: @Composable () -> Unit,
) {
    val maxW = rememberContentMaxWidth()
    Box(
        Modifier
            .fillMaxWidth()
            .then(modifier),
        contentAlignment = Alignment.TopCenter,
    ) {
        Box(
            Modifier
                .then(if (maxW != Dp.Infinity) Modifier.widthIn(max = maxW) else Modifier)
                .fillMaxWidth()
                .gcmContentPadding(),
            contentAlignment = Alignment.TopStart,
        ) {
            Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.TopStart) {
                content()
            }
        }
    }
}

@Composable
fun rememberSafeContentPadding(scaffoldPadding: PaddingValues): PaddingValues {
    val ime = WindowInsets.ime.asPaddingValues()
    val nav = WindowInsets.navigationBars.asPaddingValues()
    return remember(scaffoldPadding, ime, nav) {
        PaddingValues(
            start = scaffoldPadding.calculateLeftPadding(androidx.compose.ui.unit.LayoutDirection.Ltr),
            top = scaffoldPadding.calculateTopPadding(),
            end = scaffoldPadding.calculateRightPadding(androidx.compose.ui.unit.LayoutDirection.Ltr),
            bottom = maxOf(
                scaffoldPadding.calculateBottomPadding(),
                nav.calculateBottomPadding(),
            ) + ime.calculateBottomPadding(),
        )
    }
}