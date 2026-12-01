package pk.org.gcm.android.data.firebase

import com.google.firebase.FirebaseApp
import com.google.firebase.auth.FirebaseAuth
import com.google.firebase.firestore.FirebaseFirestore
import com.google.firebase.storage.FirebaseStorage

object FirebaseModule {

    fun isConfigured(app: android.content.Context): Boolean {
        return try {
            FirebaseApp.getInstance().options.applicationId.isNotBlank()
        } catch (_: IllegalStateException) {
            false
        }
    }

    val auth: FirebaseAuth get() = FirebaseAuth.getInstance()

    val firestore: FirebaseFirestore get() = FirebaseFirestore.getInstance()

    val storage: FirebaseStorage get() = FirebaseStorage.getInstance()
}