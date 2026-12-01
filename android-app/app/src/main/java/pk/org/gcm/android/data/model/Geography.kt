package pk.org.gcm.android.data.model

data class District(
    val id: String,
    val name: String,
    val nameUr: String? = null,
    val code: String,
    val lat: Double? = null,
    val lng: Double? = null,
)

data class Tehsil(
    val id: String,
    val districtId: String,
    val name: String,
    val code: String? = null,
)

data class UnionCouncil(
    val id: String,
    val tehsilId: String,
    val name: String,
    val code: String? = null,
)