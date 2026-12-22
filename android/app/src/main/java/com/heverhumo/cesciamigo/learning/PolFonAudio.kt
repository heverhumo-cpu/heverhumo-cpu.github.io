package com.heverhumo.cesciamigo.learning

import android.content.Context
import android.media.MediaPlayer

/**
 * Reproduce directamente el audio fonético aislado publicado por PolFon.
 * Si el MP3 no está disponible, permite abrir la ficha del sonido original.
 */
object PolFonAudio {
    private var player: MediaPlayer? = null

    @Synchronized
    fun play(context: Context, soundId: String, onUnavailable: () -> Unit) {
        stop()

        val audioUrl = "https://polfon.upol.cz/sounds/$soundId/${soundId}_p01-a.mp3"
        val next = MediaPlayer()
        player = next

        next.setOnPreparedListener { prepared ->
            synchronized(this) {
                if (player === prepared) {
                    runCatching { prepared.start() }.onFailure {
                        release(prepared)
                        onUnavailable()
                    }
                } else {
                    runCatching { prepared.release() }
                }
            }
        }

        next.setOnCompletionListener { completed ->
            synchronized(this) { release(completed) }
        }

        next.setOnErrorListener { failed, _, _ ->
            synchronized(this) {
                val wasCurrent = player === failed
                release(failed)
                if (wasCurrent) onUnavailable()
            }
            true
        }

        try {
            next.setDataSource(audioUrl)
            next.prepareAsync()
        } catch (_: Exception) {
            release(next)
            onUnavailable()
        }
    }

    @Synchronized
    fun stop() {
        player?.let { current ->
            runCatching { current.stop() }
            runCatching { current.release() }
        }
        player = null
    }

    private fun release(target: MediaPlayer) {
        if (player === target) player = null
        runCatching { target.release() }
    }
}
