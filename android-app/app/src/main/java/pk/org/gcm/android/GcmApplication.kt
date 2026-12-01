package pk.org.gcm.android

import android.app.Application
import com.google.firebase.FirebaseApp
import pk.org.gcm.android.data.AppContainer

class GcmApplication : Application() {
    lateinit var container: AppContainer
        private set

    override fun onCreate() {
        super.onCreate()
        runCatching { FirebaseApp.initializeApp(this) }
        container = AppContainer(this)
    }
}