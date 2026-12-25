package com.heverhumo.cesciamigo.missions

import com.heverhumo.cesciamigo.R

import androidx.compose.animation.animateContentSize
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.clickable
import androidx.compose.foundation.Image
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ArrowBack
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.VolumeUp
import androidx.compose.material.icons.filled.Mic
import androidx.compose.material.icons.filled.StopCircle
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.layout.ContentScale
import android.speech.tts.TextToSpeech
import android.content.Intent
import android.speech.RecognizerIntent
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import java.util.Locale
import com.heverhumo.cesciamigo.learning.PolishDialogueAudio
import com.heverhumo.cesciamigo.progress.ProgressStore
import kotlinx.coroutines.launch
import com.heverhumo.cesciamigo.ui.components.GlossyActionButton

private data class Mission(
    val id: String,
    val title: String,
    val setting: String,
    val lines: List<Pair<String, String>>,
    val reward: Int
)

private val missions = listOf(
    Mission("mission-cafe", "Un café en Polonia", "Pide una bebida y algo para comer.", listOf(
        "Dzień dobry!" to "¡Buenos días!",
        "Poproszę kawę." to "Un café, por favor.",
        "Ile płacę?" to "¿Cuánto pago?"
    ), 15),
    Mission("mission-housing", "Buscando vivienda", "Pregunta por un apartamento.", listOf(
        "Szukam mieszkania." to "Estoy buscando un apartamento.",
        "Ile wynosi czynsz?" to "¿Cuánto es el alquiler?",
        "Czy mieszkanie jest umeblowane?" to "¿El apartamento está amueblado?"
    ), 15),
    Mission("mission-train", "Un viaje en tren", "Compra un billete y encuentra tu tren.", listOf(
        "Poproszę bilet do Gdańska." to "Un billete a Gdańsk, por favor.",
        "Z którego peronu?" to "¿De qué andén?",
        "O której odjeżdża pociąg?" to "¿A qué hora sale el tren?"
    ), 15),
    Mission("mission-work", "Tu primer día de trabajo", "Aprende expresiones útiles en el trabajo.", listOf(
        "Gdzie mam pracować?" to "¿Dónde tengo que trabajar?",
        "Czy możesz mi pomóc?" to "¿Puedes ayudarme?",
        "Rozumiem." to "Entiendo."
    ), 15)
)

@Composable
fun MissionsScreen(modifier: Modifier = Modifier) {
    val context = LocalContext.current
    val store = remember { ProgressStore(context) }
    val progress by store.progress.collectAsState(initial = com.heverhumo.cesciamigo.progress.LearningProgress(0, emptySet()))
    var active by remember { mutableStateOf<Mission?>(null) }
    var step by remember { mutableIntStateOf(0) }
    var heardText by remember { mutableStateOf<String?>(null) }
    var recognitionError by remember { mutableStateOf<String?>(null) }
    val voiceLauncher = rememberLauncherForActivityResult(ActivityResultContracts.StartActivityForResult()) { result ->
        val spoken = result.data?.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS)?.firstOrNull()
        heardText = spoken
        recognitionError = if (spoken == null) "No se reconoció ninguna respuesta. Inténtalo otra vez." else null
    }
    val scope = rememberCoroutineScope()

    LaunchedEffect(active?.id, step) {
        val mission = active ?: return@LaunchedEffect
        val phrase = mission.lines.getOrNull(step)?.first ?: return@LaunchedEffect
        PolishDialogueAudio.play(context, phrase, when (mission.id) {
            "mission-cafe" -> "cafe"
            "mission-housing" -> "office"
            "mission-train" -> "station"
            "mission-work" -> "work"
            else -> null
        })
    }
    var speech by remember { mutableStateOf<TextToSpeech?>(null) }
    DisposableEffect(context) {
        var engine: TextToSpeech? = null
        engine = TextToSpeech(context) { status ->
            if (status == TextToSpeech.SUCCESS) engine?.language = Locale("pl", "PL")
        }
        speech = engine
        onDispose { speech?.stop(); speech?.shutdown(); speech = null }
    }

    LazyColumn(modifier.fillMaxSize(), contentPadding = PaddingValues(20.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        if (active == null) {
            item { Text("Misiones", fontSize = 28.sp, fontWeight = FontWeight.Bold) }
            item { Text("Practica polaco en situaciones de la vida real. Cada misión completada se recompensa una sola vez.", color = Color.DarkGray) }
            item { Text("Progreso: ${missions.count { it.id in progress.completedLessons }} de ${missions.size} · ${progress.xp} XP", color = Color(0xFF687B35), fontWeight = FontWeight.SemiBold) }
            items(missions.size) { i ->
                val mission = missions[i]
                val done = mission.id in progress.completedLessons
                val imageRes = when (mission.id) {
                    "mission-cafe" -> R.drawable.mission_cafeteria
                    "mission-housing" -> R.drawable.mission_housing
                    "mission-train" -> R.drawable.mission_train
                    "mission-work" -> R.drawable.mission_work
                    else -> R.drawable.mission_shopping
                }
                val elevation by animateDpAsState(if (active?.id == mission.id) 8.dp else 3.dp, label = "mission-card-elevation")
                Card(
                    modifier = Modifier.fillMaxWidth().animateContentSize().clickable { active = mission; step = 0 },
                    shape = RoundedCornerShape(22.dp),
                    border = BorderStroke(1.dp, Color(0xFF687B35).copy(alpha = .10f)),
                    elevation = CardDefaults.cardElevation(defaultElevation = elevation),
                    colors = CardDefaults.cardColors(containerColor = Color.White)
                ) {
                    Row(Modifier.padding(18.dp), horizontalArrangement = Arrangement.SpaceBetween) {
                        Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(5.dp)) {
                            Text(mission.title, fontWeight = FontWeight.Bold)
                            Text(mission.setting, color = Color.DarkGray, fontSize = 13.sp)
                            Text(if (done) "COMPLETADA" else "+${mission.reward} XP", color = Color(0xFF687B35), fontWeight = FontWeight.Bold, fontSize = 11.sp)
                        }
                        Image(
                            painter = painterResource(imageRes),
                            contentDescription = mission.title,
                            modifier = Modifier.size(88.dp).clip(RoundedCornerShape(16.dp)),
                            contentScale = ContentScale.Crop
                        )
                        Icon(if (done) Icons.Default.CheckCircle else Icons.Default.PlayArrow, contentDescription = null, tint = Color(0xFF687B35))
                    }
                }
            }
        } else {
            val mission = active!!
            item {
                TextButton(onClick = { active = null }) { Icon(Icons.Default.ArrowBack, null); Text("Volver a misiones") }
                Text(mission.title, fontSize = 25.sp, fontWeight = FontWeight.Bold)
                Text(mission.setting, color = Color.DarkGray)
                LinearProgressIndicator(progress = { (step + 1).toFloat() / mission.lines.size }, modifier = Modifier.fillMaxWidth())
            }
            item {
                Card(
                    modifier = Modifier.fillMaxWidth(),
                    colors = CardDefaults.cardColors(containerColor = Color.White),
                    shape = RoundedCornerShape(22.dp),
                    border = BorderStroke(1.dp, Color(0xFF687B35).copy(alpha = .12f))
                ) {
                    Column(Modifier.fillMaxWidth().padding(20.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                        Text("ESCUCHA Y PRACTICA", color = Color(0xFF687B35), fontWeight = FontWeight.Bold, fontSize = 11.sp, letterSpacing = 1.sp)
                        Text(mission.lines[step].first, fontSize = 25.sp, fontWeight = FontWeight.Bold)
                        Text(mission.lines[step].second, fontSize = 17.sp, color = Color.DarkGray)
                        OutlinedButton(
                            onClick = {
                                val phrase = mission.lines[step].first
                                if (!PolishDialogueAudio.play(context, phrase)) recognitionError = "La grabación de esta frase todavía no está disponible."
                            },
                            shape = RoundedCornerShape(14.dp)
                        ) {
                            Icon(Icons.Default.VolumeUp, contentDescription = null)
                            Spacer(Modifier.width(8.dp))
                            Text("Escuchar pronunciación")
                        }
                        Button(
                            onClick = {
                                heardText = null
                                recognitionError = null
                                val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                                    putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                                    putExtra(RecognizerIntent.EXTRA_LANGUAGE, "pl-PL")
                                    putExtra(RecognizerIntent.EXTRA_PROMPT, "Repite la frase en polaco")
                                }
                                try { voiceLauncher.launch(intent) } catch (_: Exception) {
                                    recognitionError = "El reconocimiento de voz no está disponible en este dispositivo."
                                }
                            },
                            shape = RoundedCornerShape(14.dp),
                            colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFE5EDCF), contentColor = Color(0xFF52652A))
                        ) {
                            Icon(Icons.Default.Mic, contentDescription = null)
                            Spacer(Modifier.width(8.dp))
                            Text("Repetir con micrófono")
                        }
                        heardText?.let {
                            Text("El dispositivo ha reconocido:", color = Color(0xFF687B35), fontWeight = FontWeight.SemiBold, fontSize = 12.sp)
                            Text(it, color = Color(0xFF243126), fontWeight = FontWeight.Medium)
                        }
                        recognitionError?.let { Text(it, color = Color(0xFFB34B35), fontSize = 12.sp) }
                        Text("La transcripción es orientativa; no mide con precisión tu pronunciación.", color = Color.Gray, fontSize = 11.sp)
                    }
                }
            }
            item {
                GlossyActionButton(
                    text = if (step < mission.lines.lastIndex) "Siguiente expresión" else "Completar misión",
                    onClick = {
                        heardText = null
                        recognitionError = null
                        if (step < mission.lines.lastIndex) step++ else {
                            scope.launch { store.completeLesson(mission.id, mission.reward) }
                            active = null
                        }
                    },
                    modifier = Modifier.fillMaxWidth()
                )
            }
            if (mission.id in progress.completedLessons) {
                item { Text("Ya completaste esta misión. Puedes repetirla, pero no recibirás XP adicional.", color = Color(0xFF687B35), fontSize = 13.sp) }
            }
        }
    }
}
