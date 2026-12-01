package pk.org.gcm.android.ui.assets

/** Asset paths mirroring WebsiteFiles/public */
object WebsiteAssets {
    const val HERO_VALLEY = "file:///android_asset/images/hero/hero-valley.jpg"
    const val HERO_HILLS = "file:///android_asset/images/hero/hero-hills.jpg"
    const val HERO_RIVER = "file:///android_asset/images/hero/hero-river.jpg"

    const val NATURE_MIST = "file:///android_asset/images/nature/nature-mountain-mist.jpg"
    const val NATURE_PATH = "file:///android_asset/images/nature/nature-forest-path.jpg"
    const val NATURE_PINES = "file:///android_asset/images/nature/nature-pines.jpg"
    const val NATURE_LEAVES = "file:///android_asset/images/nature/nature-sun-leaves.jpg"

    const val WATER_SUNSET = "file:///android_asset/images/water/water-lake-sunset.jpg"
    const val WATER_MOUNTAINS = "file:///android_asset/images/water/water-mountains.jpg"

    const val TREE_NURSERY = "file:///android_asset/images/tree-plantation/tree-nursery.jpg"
    const val TREE_HANDS = "file:///android_asset/images/tree-plantation/tree-seedling-hands.jpg"
    const val TREE_ROWS = "file:///android_asset/images/tree-plantation/tree-rows.jpg"

    const val CLEAN_SORTING = "file:///android_asset/images/cleanliness/clean-community-sorting.jpg"
    const val CLEAN_BINS = "file:///android_asset/images/cleanliness/clean-bins-segregation.jpg"

    const val COMMUNITY_TOGETHER = "file:///android_asset/images/community/community-together.jpg"
    const val COMMUNITY_HANDS = "file:///android_asset/images/community/community-hands.jpg"
    const val COMMUNITY_SUNSET = "file:///android_asset/images/community/community-sunset.jpg"

    const val RECYCLE_BIN = "file:///android_asset/images/recycling/recycle-bin.jpg"

    const val PILLAR_CLEAN = "file:///android_asset/icons3d/pillar-clean-green.webp"
    const val PILLAR_WATER = "file:///android_asset/icons3d/pillar-water.webp"
    const val PILLAR_CARBON = "file:///android_asset/icons3d/pillar-carbon.webp"

    fun pillarIcon(key: String): String = when {
        key.contains("water", true) -> PILLAR_WATER
        key.contains("carbon", true) -> PILLAR_CARBON
        else -> PILLAR_CLEAN
    }

    fun galleryFor(index: Int): String {
        val all = listOf(
            TREE_HANDS, CLEAN_SORTING, WATER_SUNSET, NATURE_PATH,
            COMMUNITY_TOGETHER, TREE_NURSERY, WATER_MOUNTAINS, NATURE_PINES,
            CLEAN_BINS, COMMUNITY_HANDS, TREE_ROWS, NATURE_LEAVES,
        )
        return all[index % all.size]
    }

    fun campaignBanner(title: String): String {
        val t = title.lowercase()
        return when {
            t.contains("plant") || t.contains("sapling") || t.contains("tree") -> TREE_ROWS
            t.contains("river") || t.contains("water") -> WATER_MOUNTAINS
            t.contains("clean") -> CLEAN_SORTING
            t.contains("recycl") -> RECYCLE_BIN
            else -> COMMUNITY_TOGETHER
        }
    }
}
