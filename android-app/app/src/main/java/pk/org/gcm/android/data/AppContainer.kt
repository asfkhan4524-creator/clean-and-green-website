package pk.org.gcm.android.data

import android.content.Context
import pk.org.gcm.android.data.demo.DemoRepository
import pk.org.gcm.android.data.firebase.FirebaseRepository
import pk.org.gcm.android.data.repository.DataRepository

class AppContainer(context: Context) {
    private val demo = DemoRepository()
    val repository: DataRepository = FirebaseRepository(demo)
    val session = SessionState(repository)
}