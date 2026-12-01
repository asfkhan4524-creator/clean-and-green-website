package pk.org.gcm.android.navigation

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Login
import androidx.compose.material.icons.filled.BarChart
import androidx.compose.material.icons.filled.Campaign
import androidx.compose.material.icons.filled.Eco
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.Mail
import androidx.compose.material.icons.filled.Menu
import androidx.compose.material.icons.filled.Person
import androidx.compose.material3.DrawerValue
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.ModalDrawerSheet
import androidx.compose.material3.ModalNavigationDrawer
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.NavigationDrawerItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.material3.rememberDrawerState
import androidx.compose.runtime.Composable
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.navigation.NavHostController
import kotlinx.coroutines.launch
import pk.org.gcm.android.data.model.User
import pk.org.gcm.android.data.model.UserRole
import pk.org.gcm.android.data.model.canVerify
import pk.org.gcm.android.data.model.isAdmin
import pk.org.gcm.android.ui.components.AnnouncementBar
import pk.org.gcm.android.ui.components.BrandHeader
import pk.org.gcm.android.ui.theme.Emerald
import pk.org.gcm.android.ui.theme.Forest
import pk.org.gcm.android.ui.theme.Gold

private data class NavDest(val route: String, val label: String, val icon: ImageVector)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun PublicScaffold(
    navController: NavHostController,
    currentRoute: String?,
    user: User?,
    content: @Composable (PaddingValues) -> Unit,
) {
    val drawerState = rememberDrawerState(DrawerValue.Closed)
    val scope = rememberCoroutineScope()
    val drawerItems = listOf(
        NavDest(Routes.HOME, "Home", Icons.Default.Home),
        NavDest(Routes.ABOUT, "About", Icons.Default.Eco),
        NavDest(Routes.PILLARS, "Pillars", Icons.Default.Eco),
        NavDest(Routes.ACTIVITIES, "Activities", Icons.Default.Eco),
        NavDest(Routes.MAP, "Map", Icons.Default.Eco),
        NavDest(Routes.CAMPAIGNS, "Campaigns", Icons.Default.Campaign),
        NavDest(Routes.IMPACT, "Impact", Icons.Default.BarChart),
        NavDest(Routes.GALLERY, "Gallery", Icons.Default.Eco),
        NavDest(Routes.CONTACT, "Contact", Icons.Default.Mail),
    )
    val bottom = listOf(
        NavDest(Routes.HOME, "Home", Icons.Default.Home),
        NavDest(Routes.PILLARS, "Pillars", Icons.Default.Eco),
        NavDest(Routes.IMPACT, "Impact", Icons.Default.BarChart),
        NavDest(Routes.CAMPAIGNS, "Campaigns", Icons.Default.Campaign),
        NavDest(Routes.CONTACT, "Contact", Icons.Default.Mail),
    )

    ModalNavigationDrawer(
        drawerState = drawerState,
        drawerContent = {
            ModalDrawerSheet {
                Column(Modifier.padding(16.dp)) {
                    BrandHeader()
                }
                HorizontalDivider()
                drawerItems.forEach { item ->
                    NavigationDrawerItem(
                        label = { Text(item.label) },
                        selected = currentRoute == item.route,
                        onClick = {
                            scope.launch { drawerState.close() }
                            navController.navigate(item.route) { launchSingleTop = true }
                        },
                        icon = { Icon(item.icon, null) },
                        modifier = Modifier.padding(horizontal = 8.dp),
                    )
                }
            }
        },
    ) {
        Scaffold(
            topBar = {
                Column {
                    AnnouncementBar()
                    TopAppBar(
                        title = { BrandHeader(subtitle = null) },
                        navigationIcon = {
                            IconButton(onClick = { scope.launch { drawerState.open() } }) {
                                Icon(Icons.Default.Menu, contentDescription = "Menu", tint = Forest)
                            }
                        },
                        actions = {
                            if (user != null) {
                                TextButton(onClick = {
                                    val dest = if (user.role == UserRole.VOLUNTEER) Routes.DASHBOARD else Routes.ADMIN_DASHBOARD
                                    navController.navigate(dest)
                                }) {
                                    Text("Dashboard", color = Forest, fontWeight = FontWeight.Bold)
                                }
                            } else {
                                IconButton(onClick = { navController.navigate(Routes.LOGIN) }) {
                                    Icon(Icons.AutoMirrored.Filled.Login, null, tint = Forest)
                                }
                            }
                        },
                        colors = TopAppBarDefaults.topAppBarColors(containerColor = Color.White.copy(alpha = 0.95f)),
                    )
                }
            },
            bottomBar = {
                NavigationBar(containerColor = Color.White) {
                    bottom.forEach { item ->
                        NavigationBarItem(
                            selected = currentRoute == item.route,
                            onClick = { navController.navigate(item.route) { launchSingleTop = true } },
                            icon = { Icon(item.icon, null) },
                            label = { Text(item.label) },
                            colors = NavigationBarItemDefaults.colors(
                                selectedIconColor = Forest,
                                selectedTextColor = Forest,
                                indicatorColor = Color(0xFFE8F5EE),
                            ),
                        )
                    }
                }
            },
        ) { padding -> content(padding) }
    }
}

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun AppScaffold(
    navController: NavHostController,
    currentRoute: String?,
    user: User,
    onLogout: () -> Unit,
    content: @Composable (PaddingValues) -> Unit,
) {
    val drawerState = rememberDrawerState(DrawerValue.Closed)
    val scope = rememberCoroutineScope()
    val volunteerItems = listOf(
        NavDest(Routes.DASHBOARD, "Dashboard", Icons.Default.Home),
        NavDest(Routes.SUBMIT, "Submit Activity", Icons.Default.Eco),
        NavDest(Routes.MY_ACTIVITIES, "My Activities", Icons.Default.Eco),
        NavDest(Routes.MY_CAMPAIGNS, "Campaigns", Icons.Default.Campaign),
        NavDest(Routes.NOTIFICATIONS, "Notifications", Icons.Default.Mail),
        NavDest(Routes.ACHIEVEMENTS, "Achievements", Icons.Default.Eco),
        NavDest(Routes.PROFILE, "Profile", Icons.Default.Person),
    )
    val adminItems = buildList {
        add(NavDest(Routes.ADMIN_DASHBOARD, "Admin Dashboard", Icons.Default.Home))
        if (user.role.canVerify()) add(NavDest(Routes.VERIFICATION, "Verification", Icons.Default.Eco))
        if (user.role.isAdmin()) {
            add(NavDest(Routes.USERS, "Users", Icons.Default.Person))
            add(NavDest(Routes.VOLUNTEERS, "Volunteers", Icons.Default.Eco))
            add(NavDest(Routes.SETTINGS, "Settings", Icons.Default.Eco))
        }
        add(NavDest(Routes.SUBMIT, "Submit Activity", Icons.Default.Eco))
        add(NavDest(Routes.MY_ACTIVITIES, "My Activities", Icons.Default.Eco))
        add(NavDest(Routes.PROFILE, "Profile", Icons.Default.Person))
    }
    val items = if (user.role == UserRole.VOLUNTEER) volunteerItems else adminItems

    ModalNavigationDrawer(
        drawerState = drawerState,
        drawerContent = {
            ModalDrawerSheet(drawerContainerColor = Forest) {
                Column(Modifier.padding(20.dp)) {
                    Text(user.fullName, color = Color.White, fontWeight = FontWeight.Bold)
                    Text(user.role.name.replace('_', ' '), color = Gold)
                    user.volunteerCode?.let { Text(it, color = Color.White.copy(alpha = 0.8f)) }
                }
                items.forEach { item ->
                    NavigationDrawerItem(
                        label = { Text(item.label, color = Color.White) },
                        selected = currentRoute == item.route,
                        onClick = {
                            scope.launch { drawerState.close() }
                            navController.navigate(item.route) { launchSingleTop = true }
                        },
                        icon = { Icon(item.icon, null, tint = if (currentRoute == item.route) Gold else Color.White) },
                        modifier = Modifier.padding(horizontal = 8.dp),
                    )
                }
                HorizontalDivider(color = Color.White.copy(alpha = 0.2f), modifier = Modifier.padding(vertical = 8.dp))
                NavigationDrawerItem(
                    label = { Text("Public site", color = Color.White) },
                    selected = false,
                    onClick = {
                        scope.launch { drawerState.close() }
                        navController.navigate(Routes.HOME)
                    },
                    icon = { Icon(Icons.Default.Home, null, tint = Color.White) },
                )
                NavigationDrawerItem(
                    label = { Text("Sign out", color = Color.White) },
                    selected = false,
                    onClick = {
                        scope.launch { drawerState.close() }
                        onLogout()
                        navController.navigate(Routes.HOME) { popUpTo(0) }
                    },
                    icon = { Icon(Icons.AutoMirrored.Filled.Login, null, tint = Color.White) },
                )
            }
        },
    ) {
        Scaffold(
            topBar = {
                TopAppBar(
                    title = { Text("Clean & Green Malakand", fontWeight = FontWeight.Bold, color = Color.White) },
                    navigationIcon = {
                        IconButton(onClick = { scope.launch { drawerState.open() } }) {
                            Icon(Icons.Default.Menu, null, tint = Color.White)
                        }
                    },
                    colors = TopAppBarDefaults.topAppBarColors(containerColor = Forest),
                )
            },
        ) { padding -> content(padding) }
    }
}
