package com.heverhumo.cesciamigo.account

import android.content.Context
import android.security.keystore.KeyGenParameterSpec
import android.security.keystore.KeyProperties
import android.util.Base64
import com.heverhumo.cesciamigo.progress.ProgressStore
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.security.KeyStore
import javax.crypto.Cipher
import javax.crypto.KeyGenerator
import javax.crypto.SecretKey
import javax.crypto.spec.GCMParameterSpec

private const val SUPABASE_URL = "https://emsfhcybnidmwnikujjl.supabase.co"
private const val SUPABASE_PUBLIC_KEY = "sb_publishable_YSNtAg32J8VajVTureax5Q_NhqdEqfg"

data class AccountSession(val userId: String, val email: String, val accessToken: String, val refreshToken: String)
data class AccountState(val session: AccountSession? = null, val busy: Boolean = false, val message: String = "", val error: Boolean = false)

class SupabaseAccountRepository(context: Context, private val progressStore: ProgressStore) {
    private val appContext = context.applicationContext
    private val sessions = SecureSessionStore(appContext)

    suspend fun currentSession(): AccountSession? = withContext(Dispatchers.IO) {
        val saved = sessions.read() ?: return@withContext null
        try {
            val user = request("GET", "/auth/v1/user", token = saved.accessToken)
            AccountSession(user.getString("id"), user.optString("email", saved.email), saved.accessToken, saved.refreshToken)
        } catch (_: Exception) {
            try {
                val refreshed = request("POST", "/auth/v1/token?grant_type=refresh_token", JSONObject().put("refresh_token", saved.refreshToken))
                val next = refreshed.toSession()
                sessions.write(next)
                next
            } catch (_: Exception) {
                sessions.clear()
                null
            }
        }
    }

    suspend fun signIn(email: String, password: String): AccountSession = withContext(Dispatchers.IO) {
        val result = request("POST", "/auth/v1/token?grant_type=password", JSONObject().put("email", email.trim()).put("password", password))
        result.toSession().also { sessions.write(it) }
    }

    suspend fun signUp(email: String, password: String, nickname: String): AccountSession? = withContext(Dispatchers.IO) {
        val result = request(
            "POST", "/auth/v1/signup",
            JSONObject().put("email", email.trim()).put("password", password)
                .put("data", JSONObject().put("nickname", nickname.trim()))
        )
        if (result.optString("access_token").isBlank()) null
        else result.toSession().also { sessions.write(it) }
    }

    suspend fun signOut() = withContext(Dispatchers.IO) { sessions.clear() }

    suspend fun sendPasswordReset(email: String) = withContext(Dispatchers.IO) {
        request("POST", "/auth/v1/recover?redirect_to=https%3A%2F%2Fheverhumo-cpu.github.io%2F", JSONObject().put("email", email.trim()))
    }

    suspend fun sync(session: AccountSession): String = withContext(Dispatchers.IO) {
        val remote = request(
            "GET",
            "/rest/v1/user_progress?select=progress&user_id=eq.${session.userId}",
            token = session.accessToken,
            acceptArray = true
        )
        val rows = remote.optJSONArray("rows")
        val remoteProgress = if (rows != null && rows.length() > 0) rows.getJSONObject(0).optJSONObject("progress") ?: JSONObject() else JSONObject()
        val remoteAndroid = remoteProgress.optJSONObject("android") ?: JSONObject()
        val merged = progressStore.mergeWithRemote(
            remoteAndroid.optInt("xp", 0),
            remoteAndroid.optStringSet("completedLessons"),
            remoteAndroid.optStringSet("completedActivities"),
            remoteAndroid.optStringSet("passportStamps")
        )
        val androidState = JSONObject()
            .put("xp", merged.xp)
            .put("completedLessons", JSONArray(merged.completedLessons.sorted()))
            .put("completedActivities", JSONArray(merged.completedActivities.sorted()))
            .put("passportStamps", JSONArray(merged.passportStamps.sorted()))
        remoteProgress.put("android", androidState)
        val payload = JSONObject()
            .put("user_id", session.userId)
            .put("progress", remoteProgress)
            .put("updated_at", java.time.Instant.now().toString())
        request(
            "POST", "/rest/v1/user_progress?on_conflict=user_id", payload,
            token = session.accessToken,
            prefer = "resolution=merge-duplicates,return=minimal"
        )
        "Progreso sincronizado correctamente."
    }

    private fun JSONObject.toSession(): AccountSession {
        val user = optJSONObject("user") ?: throw IllegalStateException("Supabase no devolvió los datos de usuario.")
        val access = optString("access_token")
        val refresh = optString("refresh_token")
        if (access.isBlank() || refresh.isBlank()) throw IllegalStateException("La sesión no está completa. Confirma tu correo e inicia sesión.")
        return AccountSession(user.getString("id"), user.optString("email"), access, refresh)
    }

    private fun JSONObject.optStringSet(key: String): Set<String> {
        val values = optJSONArray(key) ?: return emptySet()
        return buildSet { for (i in 0 until values.length()) values.optString(i).takeIf { it.isNotBlank() }?.let(::add) }
    }

    private fun request(
        method: String,
        path: String,
        body: JSONObject? = null,
        token: String? = null,
        prefer: String? = null,
        acceptArray: Boolean = false
    ): JSONObject {
        val connection = (URL(SUPABASE_URL + path).openConnection() as HttpURLConnection).apply {
            requestMethod = method
            connectTimeout = 15000
            readTimeout = 20000
            setRequestProperty("apikey", SUPABASE_PUBLIC_KEY)
            if (token != null) setRequestProperty("Authorization", "Bearer $token")
            setRequestProperty("Content-Type", "application/json")
            setRequestProperty("Accept", "application/json")
            if (prefer != null) setRequestProperty("Prefer", prefer)
            if (body != null) doOutput = true
        }
        try {
            if (body != null) connection.outputStream.use { it.write(body.toString().toByteArray(Charsets.UTF_8)) }
            val code = connection.responseCode
            val stream = if (code in 200..299) connection.inputStream else connection.errorStream
            val raw = stream?.bufferedReader()?.use { it.readText() }.orEmpty()
            if (code !in 200..299) {
                val message = try { JSONObject(raw).optString("msg").ifBlank { JSONObject(raw).optString("message") } } catch (_: Exception) { raw }
                throw IllegalStateException(message.ifBlank { "Error de conexión con la cuenta (HTTP $code)." })
            }
            return if (acceptArray) JSONObject().put("rows", JSONArray(raw)) else if (raw.isBlank()) JSONObject() else JSONObject(raw)
        } finally {
            connection.disconnect()
        }
    }
}

private class SecureSessionStore(context: Context) {
    private val prefs = context.getSharedPreferences("secure_account_session", Context.MODE_PRIVATE)
    private val alias = "czesc_amigo_session_key"

    fun write(session: AccountSession) {
        val plain = JSONObject().put("userId", session.userId).put("email", session.email)
            .put("accessToken", session.accessToken).put("refreshToken", session.refreshToken).toString()
        val cipher = Cipher.getInstance("AES/GCM/NoPadding")
        cipher.init(Cipher.ENCRYPT_MODE, key())
        val encrypted = cipher.doFinal(plain.toByteArray(Charsets.UTF_8))
        prefs.edit().putString("iv", Base64.encodeToString(cipher.iv, Base64.NO_WRAP))
            .putString("data", Base64.encodeToString(encrypted, Base64.NO_WRAP)).apply()
    }

    fun read(): AccountSession? {
        return try {
            val iv = prefs.getString("iv", null) ?: return null
            val data = prefs.getString("data", null) ?: return null
            val cipher = Cipher.getInstance("AES/GCM/NoPadding")
            cipher.init(Cipher.DECRYPT_MODE, key(), GCMParameterSpec(128, Base64.decode(iv, Base64.NO_WRAP)))
            val json = JSONObject(String(cipher.doFinal(Base64.decode(data, Base64.NO_WRAP)), Charsets.UTF_8))
            AccountSession(json.getString("userId"), json.getString("email"), json.getString("accessToken"), json.getString("refreshToken"))
        } catch (_: Exception) {
            clear()
            null
        }
    }

    fun clear() { prefs.edit().clear().apply() }

    private fun key(): SecretKey {
        val store = KeyStore.getInstance("AndroidKeyStore").apply { load(null) }
        (store.getKey(alias, null) as? SecretKey)?.let { return it }
        return KeyGenerator.getInstance(KeyProperties.KEY_ALGORITHM_AES, "AndroidKeyStore").apply {
            init(KeyGenParameterSpec.Builder(alias, KeyProperties.PURPOSE_ENCRYPT or KeyProperties.PURPOSE_DECRYPT)
                .setBlockModes(KeyProperties.BLOCK_MODE_GCM)
                .setEncryptionPaddings(KeyProperties.ENCRYPTION_PADDING_NONE)
                .setRandomizedEncryptionRequired(true)
                .build())
        }.generateKey()
    }
}
