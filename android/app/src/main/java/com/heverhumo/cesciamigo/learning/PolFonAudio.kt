package com.heverhumo.cesciamigo.learning

import android.content.Context
import android.media.MediaPlayer

/**
 * Reproductor de los sonidos fonéticos aislados de PolFon.
 * Los identificadores se corresponden con las fichas IPA del portal oficial.
 */
object PolFonAudio {
    private var player: MediaPlayer? = null

    fun soundIdFor(value: String): String? = when (value.trim().lowercase()) {
        "y" -> "4"           // [ɨ]
        "cz" -> "4400"       // [t͡ʂ]
        "sz" -> "4300"       // [ʂ]
        "rz", "ż" -> "4301"  // [ʐ]
        "ch", "h" -> "6300"  // [x]
        "dz" -> "3401"       // [d͡z]
        "dź" -> "5411"       // [d͡ʑ]
        "dż" -> "4401"       // [d͡ʐ]
        "ć" -> "5410"        // [t͡ɕ]
        "ś" -> "5310"        // [ɕ]
        "ź" -> "5311"        // [ʑ]
        "ń" -> "5111"        // [ɲ]
        else -> null
    }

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
