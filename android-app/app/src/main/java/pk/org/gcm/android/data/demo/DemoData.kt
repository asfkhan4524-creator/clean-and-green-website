package pk.org.gcm.android.data.demo

import pk.org.gcm.android.data.model.*

object DemoData {

    val district = District(
        id = "dist-mkd",
        name = "Malakand",
        nameUr = "مالاکنڈ",
        code = "MKD",
        lat = 34.5651,
        lng = 71.9309,
    )

    val tehsils = listOf(
        Tehsil("teh-batkhela", "dist-mkd", "Batkhela", "BTK"),
        Tehsil("teh-dargai", "dist-mkd", "Dargai", "DRG"),
        Tehsil("teh-thana", "dist-mkd", "Thana Baizai", "THB"),
    )

    val unionCouncils = listOf(
        UnionCouncil("uc-batkhela-1", "teh-batkhela", "Batkhela Urban", "BTK-U1"),
        UnionCouncil("uc-dargai-1", "teh-dargai", "Dargai Central", "DRG-C1"),
        UnionCouncil("uc-thana-1", "teh-thana", "Thana Baizai", "THB-1"),
    )

    val pillars = listOf(
        Pillar(
            id = "pillar-clean",
            key = "clean_green",
            title = "Clean & Green",
            titleUr = "صاف و سبز",
            description = "Community cleanliness, waste segregation, tree plantation, and green public spaces.",
            icon = "clean",
            color = "#087F5B",
            sortOrder = 1,
        ),
        Pillar(
            id = "pillar-water",
            key = "water",
            title = "Water Conservation",
            titleUr = "پانی کا تحفظ",
            description = "Watershed protection, rainwater harvesting awareness, and riverbank cleanup.",
            icon = "water",
            color = "#12708F",
            sortOrder = 2,
        ),
        Pillar(
            id = "pillar-carbon",
            key = "carbon",
            title = "Carbon Reduction",
            titleUr = "کاربن میں کمی",
            description = "Energy awareness, recycling drives, and low-carbon community practices.",
            icon = "carbon",
            color = "#3E8E5F",
            sortOrder = 3,
        ),
    )

    val categories = listOf(
        Category("cat-tree", "pillar-clean", "Tree Plantation", "درخت لگانا", "tree", "#087F5B", 1),
        Category("cat-clean", "pillar-clean", "Community Cleanliness", "صفائی مہم", "trash", "#0A5C44", 2),
        Category("cat-recycle", "pillar-carbon", "Recycling Drive", "ری سائیکلنگ", "recycle", "#B98A1F", 1),
        Category("cat-water", "pillar-water", "Riverbank Cleanup", "دریائی کنارے", "waves", "#12708F", 1),
    )

    val users = listOf(
        User(
            id = "user-vol-001",
            fullName = "Ayesha Khan",
            email = "volunteer@gcm.org.pk",
            phone = "+92-300-1112233",
            role = UserRole.VOLUNTEER,
            status = UserStatus.ACTIVE,
            volunteerCode = "GCM-V-1042",
            districtId = "dist-mkd",
            tehsilId = "teh-batkhela",
            unionCouncilId = "uc-batkhela-1",
            category = "Student Volunteer",
        ),
        User(
            id = "user-coord-001",
            fullName = "Imran Gul",
            email = "coordinator@gcm.org.pk",
            role = UserRole.COORDINATOR,
            status = UserStatus.ACTIVE,
            districtId = "dist-mkd",
            tehsilId = "teh-dargai",
        ),
        User(
            id = "user-admin-001",
            fullName = "Dr. Saima Riaz",
            email = "admin@gcm.org.pk",
            role = UserRole.DISTRICT_ADMIN,
            status = UserStatus.ACTIVE,
            districtId = "dist-mkd",
        ),
        User(
            id = "user-super-001",
            fullName = "Platform Administrator",
            email = "super@gcm.org.pk",
            role = UserRole.SUPER_ADMIN,
            status = UserStatus.ACTIVE,
        ),
    )

    val activities = listOf(
        Activity(
            id = "act-001",
            code = "GCM-2025-0142",
            title = "Batkhela Bazaar Cleanliness Drive",
            categoryId = "cat-clean",
            categoryName = "Community Cleanliness",
            categoryColor = "#0A5C44",
            pillarTitle = "Clean & Green",
            description = "Volunteers cleared market lanes, segregated waste, and installed awareness signage.",
            userId = "user-vol-001",
            authorName = "Ayesha Khan",
            dateIso = "2025-10-12",
            districtName = "Malakand",
            tehsilName = "Batkhela",
            ucName = "Batkhela Urban",
            lat = 34.5698,
            lng = 71.8925,
            participants = 48,
            status = ActivityStatus.VERIFIED,
            wasteCollectedKg = 320.5,
            locationsCleaned = 6,
            volunteerHours = 96.0,
            isPublic = true,
        ),
        Activity(
            id = "act-002",
            code = "GCM-2025-0198",
            title = "Dargai Hillside Plantation",
            categoryId = "cat-tree",
            categoryName = "Tree Plantation",
            categoryColor = "#087F5B",
            pillarTitle = "Clean & Green",
            description = "Native species saplings planted along erosion-prone hillside terraces.",
            userId = "user-vol-001",
            authorName = "Ayesha Khan",
            dateIso = "2025-09-28",
            districtName = "Malakand",
            tehsilName = "Dargai",
            ucName = "Dargai Central",
            lat = 34.5512,
            lng = 71.9610,
            participants = 35,
            status = ActivityStatus.VERIFIED,
            treesPlanted = 450,
            volunteerHours = 70.0,
            isPublic = true,
        ),
        Activity(
            id = "act-003",
            code = "GCM-2025-0205",
            title = "Swat Riverbank Plastic Recovery",
            categoryId = "cat-water",
            categoryName = "Riverbank Cleanup",
            categoryColor = "#12708F",
            pillarTitle = "Water Conservation",
            description = "Coordinated pickup of plastic waste from riverbank access points near Thana Baizai.",
            userId = "user-coord-001",
            authorName = "Imran Gul",
            dateIso = "2025-11-05",
            districtName = "Malakand",
            tehsilName = "Thana Baizai",
            ucName = "Thana Baizai",
            lat = 34.6120,
            lng = 71.8740,
            participants = 62,
            status = ActivityStatus.VERIFIED,
            wasteCollectedKg = 185.0,
            wasteRecycledKg = 92.0,
            volunteerHours = 124.0,
            isPublic = true,
        ),
        Activity(
            id = "act-004",
            code = "GCM-2025-0211",
            title = "School Recycling Awareness Session",
            categoryId = "cat-recycle",
            categoryName = "Recycling Drive",
            categoryColor = "#B98A1F",
            pillarTitle = "Carbon Reduction",
            description = "Interactive session on waste segregation with student volunteers.",
            userId = "user-vol-001",
            authorName = "Ayesha Khan",
            dateIso = "2025-11-18",
            districtName = "Malakand",
            tehsilName = "Batkhela",
            ucName = "Batkhela Urban",
            lat = 34.5670,
            lng = 71.8950,
            participants = 120,
            status = ActivityStatus.UNDER_REVIEW,
            wasteRecycledKg = 45.0,
            volunteerHours = 40.0,
            isPublic = true,
        ),
    )

    val campaigns = listOf(
        Campaign(
            id = "camp-001",
            title = "Malakand Clean Week 2025",
            titleUr = "ملاکنڈ صاف ہفتہ",
            description = "District-wide coordinated cleanliness activities across all tehsils.",
            pillarId = "pillar-clean",
            status = "ACTIVE",
            startDate = "2025-11-20",
            endDate = "2025-11-27",
            targetParticipants = 500,
            registeredCount = 312,
        ),
        Campaign(
            id = "camp-002",
            title = "Million Saplings Malakand",
            titleUr = "ملاکنڈ میں لاکھوں پودے",
            description = "Monsoon plantation campaign targeting schools and community forests.",
            pillarId = "pillar-clean",
            status = "ACTIVE",
            startDate = "2025-08-01",
            endDate = "2026-03-31",
            targetParticipants = 1200,
            registeredCount = 876,
        ),
        Campaign(
            id = "camp-003",
            title = "River Guardians Initiative",
            titleUr = "دریاؤں کے محافظ",
            description = "Protect watersheds and reduce plastic along river corridors.",
            pillarId = "pillar-water",
            status = "UPCOMING",
            startDate = "2026-01-15",
            endDate = null,
            targetParticipants = 300,
            registeredCount = 89,
        ),
    )

    val notifications = listOf(
        AppNotification(
            id = "n-1",
            userId = "user-vol-001",
            title = "Activity verified",
            body = "Your activity GCM-2025-0142 has been verified.",
            createdAt = "2025-10-14T09:00:00Z",
            read = false,
            type = "VERIFICATION",
        ),
        AppNotification(
            id = "n-2",
            userId = "user-vol-001",
            title = "Campaign reminder",
            body = "Malakand Clean Week starts this Thursday — register your team.",
            createdAt = "2025-11-19T08:30:00Z",
            read = true,
            type = "CAMPAIGN",
        ),
    )

    val achievements = listOf(
        Achievement(
            id = "ach-1",
            userId = "user-vol-001",
            badgeKey = "GREEN_CHAMPION",
            title = "Green Champion",
            description = "Sustained environmental contribution across the platform.",
            color = "#087F5B",
            earnedAt = "2025-10-01",
        ),
        Achievement(
            id = "ach-2",
            userId = "user-vol-001",
            badgeKey = "CLEANLINESS_HERO",
            title = "Cleanliness Hero",
            description = "Dedicated to community cleanliness drives.",
            color = "#0A5C44",
            earnedAt = "2025-09-15",
        ),
    )

    val gallery = listOf(
        GalleryItem("g1", "Community cleanup", "Batkhela market lanes", "clean_green", color = "#087F5B"),
        GalleryItem("g2", "Tree nursery", "Saplings ready for plantation", "clean_green", color = "#3E8E5F"),
        GalleryItem("g3", "Riverbank team", "Plastic recovery at Swat corridor", "water", color = "#12708F"),
        GalleryItem("g4", "Recycling workshop", "School awareness session", "carbon", color = "#D8B34A"),
    )

    val stats = PlatformStats(
        verifiedActivities = 142,
        activeVolunteers = 876,
        treesPlanted = 24_500,
        wasteCollectedKg = 18_420.0,
        wasteRecycledKg = 7_850.0,
        volunteerHours = 12_640.0,
        localities = 48,
        campaignsActive = 2,
        tehsilsCovered = 3,
    )

    fun userById(id: String): User? = users.find { it.id == id }
}