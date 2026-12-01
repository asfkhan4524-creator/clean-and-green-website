package pk.org.gcm.android

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.Surface
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.ui.Modifier
import pk.org.gcm.android.navigation.GcmNavGraph
import pk.org.gcm.android.ui.responsive.GcmAdaptiveScope
import pk.org.gcm.android.ui.theme.BackgroundLight
import pk.org.gcm.android.ui.theme.GcmTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val app = application as GcmApplication
        enableEdgeToEdge()
        setContent {
            GcmTheme {
                CompositionLocalProvider(LocalAppContainer provides app.container) {
                    Surface(
                        modifier = Modifier.fillMaxSize(),
                        color = BackgroundLight,
                    ) {
                        GcmAdaptiveScope {
                            GcmNavGraph()
                        }
                    }
                }
            }
        }
    }
}