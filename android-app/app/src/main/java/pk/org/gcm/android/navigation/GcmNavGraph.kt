package pk.org.gcm.android.navigation

import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.navigation.NavGraph.Companion.findStartDestination
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import pk.org.gcm.android.LocalAppContainer
import pk.org.gcm.android.data.model.UserRole
import pk.org.gcm.android.ui.admin.AdminDashboardScreen
import pk.org.gcm.android.ui.admin.SettingsScreen
import pk.org.gcm.android.ui.admin.UsersScreen
import pk.org.gcm.android.ui.admin.VerificationScreen
import pk.org.gcm.android.ui.admin.VolunteersScreen
import pk.org.gcm.android.ui.auth.LoginScreen
import pk.org.gcm.android.ui.auth.RegisterScreen
import pk.org.gcm.android.ui.publicscreens.AboutScreen
import pk.org.gcm.android.ui.publicscreens.ActivitiesScreen
import pk.org.gcm.android.ui.publicscreens.CampaignsScreen
import pk.org.gcm.android.ui.publicscreens.ContactScreen
import pk.org.gcm.android.ui.publicscreens.GalleryScreen
import pk.org.gcm.android.ui.publicscreens.HomeScreen
import pk.org.gcm.android.ui.publicscreens.ImpactScreen
import pk.org.gcm.android.ui.publicscreens.MapScreen
import pk.org.gcm.android.ui.publicscreens.PillarsScreen
import pk.org.gcm.android.ui.volunteer.AchievementsScreen
import pk.org.gcm.android.ui.volunteer.DashboardScreen
import pk.org.gcm.android.ui.volunteer.MyActivitiesScreen
import pk.org.gcm.android.ui.volunteer.MyCampaignsScreen
import pk.org.gcm.android.ui.volunteer.NotificationsScreen
import pk.org.gcm.android.ui.volunteer.ProfileScreen
import pk.org.gcm.android.ui.volunteer.SubmitActivityScreen

private val APP_ROUTES = setOf(
    Routes.DASHBOARD,
    Routes.SUBMIT,
    Routes.MY_ACTIVITIES,
    Routes.MY_CAMPAIGNS,
    Routes.NOTIFICATIONS,
    Routes.ACHIEVEMENTS,
    Routes.PROFILE,
    Routes.ADMIN_DASHBOARD,
    Routes.VERIFICATION,
    Routes.USERS,
    Routes.VOLUNTEERS,
    Routes.SETTINGS,
)

private fun postLoginRoute(role: UserRole): String =
    if (role == UserRole.VOLUNTEER) Routes.DASHBOARD else Routes.ADMIN_DASHBOARD

@Composable
fun GcmNavGraph() {
    val navController = rememberNavController()
    val container = LocalAppContainer.current
    val user = container.session.currentUser
    val navBackStackEntry by navController.currentBackStackEntryAsState()
    val currentRoute = navBackStackEntry?.destination?.route

    val requiresAuth = currentRoute in APP_ROUTES
    LaunchedEffect(requiresAuth, user) {
        if (requiresAuth && user == null) {
            navController.navigate(Routes.LOGIN) {
                popUpTo(navController.graph.findStartDestination().id) { saveState = true }
                launchSingleTop = true
            }
        }
    }

    val useAppScaffold = user != null && currentRoute in APP_ROUTES

    val content: @Composable (androidx.compose.foundation.layout.PaddingValues) -> Unit = { padding ->
        NavHost(
            navController = navController,
            startDestination = Routes.HOME,
            modifier = Modifier.fillMaxSize(),
        ) {
            composable(Routes.HOME) {
                HomeScreen(
                    padding = padding,
                    loggedIn = user != null,
                    onJoin = { navController.navigate(Routes.REGISTER) },
                    onDashboard = {
                        if (user != null) {
                            navController.navigate(postLoginRoute(user.role))
                        } else {
                            navController.navigate(Routes.LOGIN)
                        }
                    },
                    onSubmit = {
                        if (user != null) {
                            navController.navigate(Routes.SUBMIT)
                        } else {
                            navController.navigate(Routes.LOGIN)
                        }
                    },
                    onImpact = { navController.navigate(Routes.IMPACT) },
                    onPillars = { navController.navigate(Routes.PILLARS) },
                )
            }
            composable(Routes.ABOUT) { AboutScreen(padding) }
            composable(Routes.PILLARS) { PillarsScreen(padding) }
            composable(Routes.ACTIVITIES) { ActivitiesScreen(padding) }
            composable(Routes.MAP) { MapScreen(padding) }
            composable(Routes.CAMPAIGNS) { CampaignsScreen(padding) }
            composable(Routes.IMPACT) { ImpactScreen(padding) }
            composable(Routes.GALLERY) { GalleryScreen(padding) }
            composable(Routes.CONTACT) { ContactScreen(padding) }

            composable(Routes.LOGIN) {
                LoginScreen(
                    padding = padding,
                    onNavigateRegister = { navController.navigate(Routes.REGISTER) },
                    onLoginSuccess = { role ->
                        navController.navigate(postLoginRoute(role)) {
                            popUpTo(Routes.HOME) { inclusive = false }
                            launchSingleTop = true
                        }
                    },
                    onBack = {
                        navController.popBackStack()
                    },
                )
            }
            composable(Routes.REGISTER) {
                RegisterScreen(
                    padding = padding,
                    onNavigateLogin = { navController.navigate(Routes.LOGIN) },
                    onRegisterSuccess = {
                        navController.navigate(Routes.DASHBOARD) {
                            popUpTo(Routes.HOME) { inclusive = false }
                            launchSingleTop = true
                        }
                    },
                )
            }

            composable(Routes.DASHBOARD) {
                val u = user ?: return@composable
                DashboardScreen(
                    padding = padding,
                    user = u,
                    onSubmit = { navController.navigate(Routes.SUBMIT) },
                    onMyActivities = { navController.navigate(Routes.MY_ACTIVITIES) },
                )
            }
            composable(Routes.SUBMIT) {
                val u = user ?: return@composable
                SubmitActivityScreen(
                    padding = padding,
                    user = u,
                    onSubmitted = { navController.navigate(Routes.MY_ACTIVITIES) },
                )
            }
            composable(Routes.MY_ACTIVITIES) {
                val u = user ?: return@composable
                MyActivitiesScreen(padding, u)
            }
            composable(Routes.MY_CAMPAIGNS) {
                val u = user ?: return@composable
                MyCampaignsScreen(padding, u)
            }
            composable(Routes.NOTIFICATIONS) {
                val u = user ?: return@composable
                NotificationsScreen(padding, u)
            }
            composable(Routes.ACHIEVEMENTS) {
                val u = user ?: return@composable
                AchievementsScreen(padding, u)
            }
            composable(Routes.PROFILE) {
                val u = user ?: return@composable
                ProfileScreen(
                    padding = padding,
                    user = u,
                    onLogout = {
                        container.session.logout()
                        navController.navigate(Routes.HOME) {
                            popUpTo(0)
                        }
                    },
                )
            }

            composable(Routes.ADMIN_DASHBOARD) {
                val u = user ?: return@composable
                AdminDashboardScreen(padding, u)
            }
            composable(Routes.VERIFICATION) {
                val u = user ?: return@composable
                VerificationScreen(padding, u)
            }
            composable(Routes.USERS) {
                val u = user ?: return@composable
                UsersScreen(padding, u)
            }
            composable(Routes.VOLUNTEERS) {
                val u = user ?: return@composable
                VolunteersScreen(padding, u)
            }
            composable(Routes.SETTINGS) {
                val u = user ?: return@composable
                SettingsScreen(padding, u)
            }
        }
    }

    if (useAppScaffold) {
        AppScaffold(
            navController = navController,
            currentRoute = currentRoute,
            user = user!!,
            onLogout = {
                container.session.logout()
            },
        ) { padding -> content(padding) }
    } else {
        PublicScaffold(
            navController = navController,
            currentRoute = currentRoute,
            user = user,
        ) { padding -> content(padding) }
    }
}