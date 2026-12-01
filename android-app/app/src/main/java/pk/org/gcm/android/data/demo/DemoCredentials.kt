package pk.org.gcm.android.data.demo

data class DemoCredential(
    val email: String,
    val password: String,
    val userId: String,
)

object DemoCredentials {
    val accounts = listOf(
        DemoCredential("volunteer@gcm.org.pk", "Vol@123", "user-vol-001"),
        DemoCredential("coordinator@gcm.org.pk", "Coord@123", "user-coord-001"),
        DemoCredential("admin@gcm.org.pk", "Admin@123", "user-admin-001"),
        DemoCredential("super@gcm.org.pk", "Super@123", "user-super-001"),
    )

    fun match(email: String, password: String): DemoCredential? =
        accounts.firstOrNull { it.email.equals(email.trim(), ignoreCase = true) && it.password == password }
}