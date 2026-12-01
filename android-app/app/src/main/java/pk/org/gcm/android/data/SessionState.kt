package pk.org.gcm.android.data

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import pk.org.gcm.android.data.model.User
import pk.org.gcm.android.data.repository.DataRepository
import pk.org.gcm.android.data.repository.LoginResult

class SessionState(private val repository: DataRepository) {

    var currentUser by mutableStateOf<User?>(null)
        private set

    var isLoading by mutableStateOf(false)
        private set

    var lastError by mutableStateOf<String?>(null)
        private set

    val isLoggedIn: Boolean get() = currentUser != null

    val isDemoMode: Boolean get() = repository.isDemoMode

    init {
        currentUser = repository.currentUser()
    }

    fun login(email: String, password: String, onResult: (Boolean) -> Unit = {}) {
        isLoading = true
        lastError = null
        CoroutineScope(Dispatchers.Main).launch {
            when (val result = repository.signIn(email, password)) {
                is LoginResult.Success -> {
                    currentUser = result.user
                    onResult(true)
                }
                is LoginResult.Failure -> {
                    lastError = result.message
                    onResult(false)
                }
            }
            isLoading = false
        }
    }

    fun register(
        fullName: String,
        email: String,
        password: String,
        phone: String?,
        onResult: (Boolean) -> Unit = {},
    ) {
        isLoading = true
        lastError = null
        CoroutineScope(Dispatchers.Main).launch {
            when (val result = repository.registerVolunteer(fullName, email, password, phone)) {
                is LoginResult.Success -> {
                    currentUser = result.user
                    onResult(true)
                }
                is LoginResult.Failure -> {
                    lastError = result.message
                    onResult(false)
                }
            }
            isLoading = false
        }
    }

    fun logout() {
        CoroutineScope(Dispatchers.Main).launch {
            repository.signOut()
            currentUser = null
        }
    }
}