package pk.org.gcm.android.ui.auth

import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ExperimentalLayoutApi
import androidx.compose.foundation.layout.FlowRow
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import pk.org.gcm.android.LocalAppContainer
import pk.org.gcm.android.data.demo.DemoCredentials
import pk.org.gcm.android.data.model.UserRole
import pk.org.gcm.android.ui.components.BrandMarkChip
import pk.org.gcm.android.ui.components.OutlineAction
import pk.org.gcm.android.ui.components.PrimaryButton
import pk.org.gcm.android.ui.components.SectionTitle
import pk.org.gcm.android.ui.theme.Emerald
import pk.org.gcm.android.ui.theme.Forest
import pk.org.gcm.android.ui.theme.Gold

private val demoChips = DemoCredentials.accounts

@Composable
fun LoginScreen(
    padding: PaddingValues,
    onNavigateRegister: () -> Unit,
    onLoginSuccess: (UserRole) -> Unit,
    onBack: () -> Unit,
) {
    val session = LocalAppContainer.current.session
    var email by rememberSaveable { mutableStateOf("") }
    var password by rememberSaveable { mutableStateOf("") }

    Column(
        Modifier
            .fillMaxSize()
            .padding(padding)
            .verticalScroll(rememberScrollState()),
    ) {
        pk.org.gcm.android.ui.components.HeroBackground(
            assetUri = pk.org.gcm.android.ui.assets.WebsiteAssets.HERO_HILLS,
            modifier = Modifier.fillMaxWidth().height(200.dp),
        ) {
            Column(
                Modifier.fillMaxSize().padding(20.dp),
                verticalArrangement = Arrangement.Bottom,
                horizontalAlignment = Alignment.CenterHorizontally,
            ) {
                BrandMarkChip(size = 56)
                Spacer(Modifier.height(12.dp))
                Text("Welcome back", color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 22.sp)
                Text("Sign in to record and verify activities", color = Color.White.copy(alpha = 0.85f), fontSize = 13.sp)
            }
        }

        Column(Modifier.padding(20.dp)) {
            SectionTitle("Account", "Sign in")
            Spacer(Modifier.height(16.dp))
            OutlinedTextField(
                value = email,
                onValueChange = { email = it },
                label = { Text("Email") },
                modifier = Modifier.fillMaxWidth(),
                singleLine = true,
            )
            Spacer(Modifier.height(10.dp))
            OutlinedTextField(
                value = password,
                onValueChange = { password = it },
                label = { Text("Password") },
                modifier = Modifier.fillMaxWidth(),
                singleLine = true,
                visualTransformation = PasswordVisualTransformation(),
            )
            session.lastError?.let {
                Spacer(Modifier.height(8.dp))
                Text(it, color = Color(0xFFB3261E), fontSize = 13.sp)
            }
            Spacer(Modifier.height(16.dp))
            if (session.isLoading) {
                Box(Modifier.fillMaxWidth(), contentAlignment = Alignment.Center) {
                    CircularProgressIndicator(color = Emerald)
                }
            } else {
                PrimaryButton(
                    "Sign in",
                    onClick = {
                        session.login(email, password) { ok ->
                            if (ok) {
                                session.currentUser?.let { onLoginSuccess(it.role) }
                            }
                        }
                    },
                    modifier = Modifier.fillMaxWidth(),
                    enabled = email.isNotBlank() && password.isNotBlank(),
                )
            }
            Spacer(Modifier.height(8.dp))
            OutlineAction("Create volunteer account", onNavigateRegister, Modifier.fillMaxWidth())
            TextButton(onClick = onBack) { Text("Back to public site", color = Forest) }

            Spacer(Modifier.height(24.dp))
            DemoAccountChips(
                onSelect = { cred ->
                    email = cred.email
                    password = cred.password
                },
            )
        }
    }
}

@OptIn(ExperimentalLayoutApi::class)
@Composable
private fun DemoAccountChips(onSelect: (pk.org.gcm.android.data.demo.DemoCredential) -> Unit) {
    Text("Demo accounts", fontWeight = FontWeight.Bold, color = Forest)
    Text("Tap a chip to fill credentials", color = Color.Gray, fontSize = 12.sp)
    Spacer(Modifier.height(10.dp))
    FlowRow(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
        demoChips.forEach { cred ->
            Surface(
                modifier = Modifier.clickable { onSelect(cred) },
                color = Color(0xFFE8F5EE),
                shape = RoundedCornerShape(50),
            ) {
                Text(
                    cred.email.substringBefore("@"),
                    modifier = Modifier.padding(horizontal = 14.dp, vertical = 8.dp),
                    color = Forest,
                    fontWeight = FontWeight.SemiBold,
                    fontSize = 12.sp,
                )
            }
        }
    }
}

@Composable
fun RegisterScreen(
    padding: PaddingValues,
    onNavigateLogin: () -> Unit,
    onRegisterSuccess: () -> Unit,
) {
    val session = LocalAppContainer.current.session
    var fullName by rememberSaveable { mutableStateOf("") }
    var email by rememberSaveable { mutableStateOf("") }
    var phone by rememberSaveable { mutableStateOf("") }
    var password by rememberSaveable { mutableStateOf("") }

    Column(
        Modifier
            .fillMaxSize()
            .padding(padding)
            .verticalScroll(rememberScrollState())
            .padding(20.dp),
    ) {
        Card(
            modifier = Modifier.fillMaxWidth(),
            colors = CardDefaults.cardColors(containerColor = Forest),
            shape = RoundedCornerShape(20.dp),
        ) {
            Column(Modifier.padding(20.dp)) {
                Text("Join Clean & Green Malakand", color = Gold, fontWeight = FontWeight.Bold, fontSize = 11.sp)
                Spacer(Modifier.height(6.dp))
                Text("Volunteer registration", color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 20.sp)
                Text(
                    "Register to submit activities for coordinator verification.",
                    color = Color.White.copy(alpha = 0.85f),
                    fontSize = 13.sp,
                )
            }
        }
        Spacer(Modifier.height(20.dp))
        SectionTitle("Your details", "Create account")
        Spacer(Modifier.height(12.dp))
        OutlinedTextField(fullName, { fullName = it }, label = { Text("Full name") }, modifier = Modifier.fillMaxWidth())
        Spacer(Modifier.height(8.dp))
        OutlinedTextField(email, { email = it }, label = { Text("Email") }, modifier = Modifier.fillMaxWidth())
        Spacer(Modifier.height(8.dp))
        OutlinedTextField(phone, { phone = it }, label = { Text("Phone (optional)") }, modifier = Modifier.fillMaxWidth())
        Spacer(Modifier.height(8.dp))
        OutlinedTextField(
            password,
            { password = it },
            label = { Text("Password") },
            modifier = Modifier.fillMaxWidth(),
            visualTransformation = PasswordVisualTransformation(),
        )
        session.lastError?.let {
            Spacer(Modifier.height(8.dp))
            Text(it, color = Color(0xFFB3261E), fontSize = 13.sp)
        }
        Spacer(Modifier.height(16.dp))
        if (session.isLoading) {
            CircularProgressIndicator(color = Emerald, modifier = Modifier.align(Alignment.CenterHorizontally))
        } else {
            PrimaryButton(
                "Register",
                onClick = {
                    session.register(fullName, email, password, phone.ifBlank { null }) { ok ->
                        if (ok) onRegisterSuccess()
                    }
                },
                modifier = Modifier.fillMaxWidth(),
                enabled = fullName.isNotBlank() && email.isNotBlank() && password.length >= 6,
            )
        }
        Spacer(Modifier.height(8.dp))
        TextButton(onClick = onNavigateLogin) {
            Text("Already have an account? Sign in", color = Forest, fontWeight = FontWeight.SemiBold)
        }
    }
}