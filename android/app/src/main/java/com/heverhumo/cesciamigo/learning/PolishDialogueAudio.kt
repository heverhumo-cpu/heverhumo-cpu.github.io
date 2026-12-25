package com.heverhumo.cesciamigo.learning

import android.content.Context
import android.media.MediaPlayer
import org.json.JSONObject

object PolishDialogueAudio {
    private var player: MediaPlayer? = null
    private var index: JSONObject? = null
    private var vocabularyIndex: JSONObject? = null

    @Synchronized
    fun play(context: Context, phrase: String, role: String? = null): Boolean {
        return try {
            val lookup = index ?: JSONObject(
                context.assets.open("dialog-audio-index.json").bufferedReader(Charsets.UTF_8).use { it.readText() }
            ).also { index = it }
            val roleKey = if (role.isNullOrBlank()) "" else "$role|$phrase"
            var assetPath = if (roleKey.isNotBlank()) lookup.optString(roleKey) else ""
            if (assetPath.isBlank()) assetPath = lookup.optString(phrase)
            if (assetPath.isBlank()) {
                val vocabulary = vocabularyIndex ?: JSONObject(
                    context.assets.open("vocabulary-audio-index.json").bufferedReader(Charsets.UTF_8).use { it.readText() }
                ).also { vocabularyIndex = it }
                assetPath = vocabulary.optString(phrase)
            }
            if (assetPath.isBlank()) return false

            player?.runCatching { stop(); release() }
            player = null
            val descriptor = context.assets.openFd(assetPath)
            val next = MediaPlayer()
            next.setDataSource(descriptor.fileDescriptor, descriptor.startOffset, descriptor.length)
            descriptor.close()
            next.setOnCompletionListener { finished ->
                synchronized(this) {
                    if (player === finished) player = null
                    finished.release()
                }
            }
            next.setOnErrorListener { failed, _, _ ->
                synchronized(this) {
                    if (player === failed) player = null
                    failed.release()
                }
                true
            }
            player = next
            next.setOnPreparedListener { it.start() }
            next.prepareAsync()
            true
        } catch (_: Exception) {
            false
        }
    }

    @Synchronized
    fun stop() {
        player?.runCatching { stop(); release() }
        player = null
    }
}
