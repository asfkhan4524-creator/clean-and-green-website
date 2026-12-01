package pk.org.gcm.android

import androidx.compose.runtime.compositionLocalOf
import pk.org.gcm.android.data.AppContainer

val LocalAppContainer = compositionLocalOf<AppContainer> {
    error("AppContainer not provided")
}