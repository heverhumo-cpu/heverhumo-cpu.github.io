package com.heverhumo.cesciamigo.progress

import android.content.Context
import androidx.datastore.preferences.core.edit
import androidx.datastore.preferences.core.intPreferencesKey
import androidx.datastore.preferences.core.stringSetPreferencesKey
import androidx.datastore.preferences.preferencesDataStore
import kotlinx.coroutines.flow.Flow
import kotlinx.coroutines.flow.map\nimport kotlinx.coroutines.flow.first

private val Context.progressDataStore by preferencesDataStore(name = "learning_progress")

data class LearningProgress(val xp: Int, val completedLessons: Set<String>, val passportStamps: Set<String> = emptySet(), val completedActivities: Set<String> = emptySet())

class ProgressStore(private val context: Context) {
    private val xpKey = intPreferencesKey("xp")
    private val completedKey = stringSetPreferencesKey("completed_lessons")
    private val passportKey = stringSetPreferencesKey("passport_stamps")
    private val activitiesKey = stringSetPreferencesKey("completed_activities")

    val progress: Flow<LearningProgress> = context.progressDataStore.data.map { preferences ->
        LearningProgress(
            xp = preferences[xpKey] ?: 0,
            completedLessons = preferences[completedKey] ?: emptySet(),
            passportStamps = preferences[passportKey] ?: emptySet(),
            completedActivities = preferences[activitiesKey] ?: emptySet()
        )
    }

    suspend fun mergeWithRemote(
        remoteXp: Int,
        remoteLessons: Set<String>,
        remoteActivities: Set<String>,
        remoteStamps: Set<String>
    ): LearningProgress {
        context.progressDataStore.edit { preferences ->
            preferences[xpKey] = maxOf(preferences[xpKey] ?: 0, remoteXp)
            preferences[completedKey] = (preferences[completedKey] ?: emptySet()) + remoteLessons
            preferences[activitiesKey] = (preferences[activitiesKey] ?: emptySet()) + remoteActivities
            preferences[passportKey] = (preferences[passportKey] ?: emptySet()) + remoteStamps
        }
        return progress.map { it }.first()
    }

    suspend fun completeLesson(lessonId: String, rewardXp: Int = 20) {
        context.progressDataStore.edit { preferences ->
            val completed = preferences[completedKey] ?: emptySet()
            if (lessonId !in completed) {
                preferences[completedKey] = completed + lessonId
                preferences[xpKey] = (preferences[xpKey] ?: 0) + rewardXp
            }
        }
    }

    suspend fun completeActivity(activityId: String, rewardXp: Int = 5) {
        context.progressDataStore.edit { preferences ->
            val completed = preferences[activitiesKey] ?: emptySet()
            if (activityId !in completed) {
                preferences[activitiesKey] = completed + activityId
                preferences[xpKey] = (preferences[xpKey] ?: 0) + rewardXp
            }
        }
    }

    suspend fun collectPassportStamp(stampId: String, rewardXp: Int = 10) {
        context.progressDataStore.edit { preferences ->
            val stamps = preferences[passportKey] ?: emptySet()
            if (stampId !in stamps) {
                preferences[passportKey] = stamps + stampId
                preferences[xpKey] = (preferences[xpKey] ?: 0) + rewardXp
            }
        }
    }
}
