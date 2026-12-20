package com.heverhumo.cesciamigo.learning

import androidx.compose.animation.core.animateDpAsState
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.background
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.VolumeUp
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.School
import androidx.compose.material.icons.filled.PlayCircle
import androidx.compose.material.icons.filled.Mic
import androidx.compose.ui.Alignment
import android.speech.tts.TextToSpeech
import android.content.Intent
import android.net.Uri
import android.speech.RecognizerIntent
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.ui.platform.LocalContext
import java.util.Locale
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.heverhumo.cesciamigo.progress.ProgressStore
import kotlinx.coroutines.launch
import com.heverhumo.cesciamigo.ui.components.GlossyActionButton

private val CourseOlive = Color(0xFF687B35)
private val CourseOrange = Color(0xFFFF8A24)
private val CourseInk = Color(0xFF243126)

private fun isPolFonSoundUnit(value: String): Boolean =
    value.trim().lowercase() in setOf("ch", "cz", "dz", "dź", "dż", "rz", "sz", "szcz", "dzi", "ć", "ś", "ź", "ż")

private fun playCourseWord(context: android.content.Context, speech: TextToSpeech?, phrase: String) {
    if (isPolFonSoundUnit(phrase)) {
        context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://polfon.upol.cz/index.php?page=orthography")))
    } else if (!PolishDialogueAudio.play(context, phrase)) {
        speech?.speak(phrase, TextToSpeech.QUEUE_FLUSH, null, phrase)
    }
}

@Composable
private fun CourseSoundButton(onClick: () -> Unit) {
    Box(
        modifier = Modifier.size(44.dp).background(Color(0xFFE7EFD6), CircleShape).clickable(onClick = onClick),
        contentAlignment = Alignment.Center
    ) {
        Icon(Icons.Default.VolumeUp, contentDescription = "Escuchar", tint = CourseOlive, modifier = Modifier.size(23.dp))
    }
}

@Composable
fun NativeCoursesScreen(
    modifier: Modifier = Modifier,
    catalog: Map<String, NativeCourse>,
    progressStore: ProgressStore,
    completedLessons: Set<String>
) {
    var level by remember { mutableStateOf("A0") }
    var unit by remember { mutableStateOf<NativeUnit?>(null) }
    var lesson by remember { mutableStateOf<NativeLesson?>(null) }
    var questionIndex by remember { mutableIntStateOf(-1) }
    var explanationPage by remember { mutableIntStateOf(0) }
    var selectedAnswer by remember { mutableIntStateOf(-1) }
    var correctCount by remember { mutableIntStateOf(0) }
    var finished by remember { mutableStateOf(false) }
    var activeWord by remember { mutableStateOf<String?>(null) }
    var spokenAttempt by remember { mutableStateOf<String?>(null) }
    var speechRecognitionMessage by remember { mutableStateOf<String?>(null) }
    val speakingLauncher = rememberLauncherForActivityResult(ActivityResultContracts.StartActivityForResult()) { result ->
        spokenAttempt = result.data?.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS)?.firstOrNull()
        speechRecognitionMessage = if (spokenAttempt == null) "No se reconoció la frase. Puedes intentarlo de nuevo." else null
    }
    val scope = rememberCoroutineScope()
    val context = LocalContext.current
    var speech by remember { mutableStateOf<TextToSpeech?>(null) }
    DisposableEffect(context) {
        var engine: TextToSpeech? = null
        engine = TextToSpeech(context) { status ->
            if (status == TextToSpeech.SUCCESS) {
                engine?.language = Locale("pl", "PL")
            }
        }
        speech = engine
        onDispose {
            speech?.stop()
            speech?.shutdown()
            speech = null
        }
    }
    val course = catalog[level]

    fun resetLesson() {
        lesson = null
        explanationPage = 0
        questionIndex = -1
        selectedAnswer = -1
        correctCount = 0
        finished = false
    }

    LazyColumn(
        modifier = modifier.fillMaxSize(),
        contentPadding = PaddingValues(start = 18.dp, end = 18.dp, top = 18.dp, bottom = 40.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        if (lesson == null && unit == null) {
            item { Text("Cursos", fontSize = 28.sp, fontWeight = FontWeight.Bold, color = CourseInk) }
            item { Text("Contenido original de Cześć Amigo · seis unidades por nivel.", color = CourseInk.copy(alpha = .7f)) }
            item {
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                    listOf("A0", "A1", "A2", "B1", "B2").forEach { value ->
                        FilterChip(
                            selected = level == value,
                            onClick = { level = value },
                            label = { Text(value, fontWeight = FontWeight.SemiBold) },
                            colors = FilterChipDefaults.filterChipColors(
                                selectedContainerColor = Color(0xFFE5EDCF),
                                selectedLabelColor = CourseOlive,
                                containerColor = Color.White,
                                labelColor = CourseInk
                            ),
                            border = FilterChipDefaults.filterChipBorder(
                                enabled = true,
                                selected = level == value,
                                borderColor = CourseOlive.copy(alpha = .35f),
                                selectedBorderColor = CourseOlive.copy(alpha = .55f)
                            )
                        )
                    }
                }
            }
            item {
                Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween, verticalAlignment = androidx.compose.ui.Alignment.CenterVertically) {
                    Text(course?.let { "${it.units.size} unidades" } ?: "Cargando nivel…", color = CourseOlive, fontWeight = FontWeight.Bold, fontSize = 16.sp)
                    Text("${course?.units?.sumOf { it.lessons.size } ?: 0} lecciones", color = CourseInk.copy(alpha = .58f), fontSize = 12.sp)
                }
            }
            course?.units?.forEachIndexed { unitIndex, currentUnit ->
                item(key = currentUnit.id) {
                    val doneCount = currentUnit.lessons.count { it.id in completedLessons }
                    val total = currentUnit.lessons.size.coerceAtLeast(1)
                    val cardElevation by animateDpAsState(if (unit?.id == currentUnit.id) 6.dp else 2.dp, label = "unit-card-elevation")
                    Card(
                        modifier = Modifier.fillMaxWidth().clickable { unit = currentUnit },
                        shape = RoundedCornerShape(22.dp),
                        border = BorderStroke(1.dp, CourseOlive.copy(alpha = .12f)),
                        elevation = CardDefaults.cardElevation(defaultElevation = cardElevation),
                        colors = CardDefaults.cardColors(containerColor = Color.White)
                    ) {
                        Column(Modifier.fillMaxWidth().padding(17.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                            Row(verticalAlignment = androidx.compose.ui.Alignment.CenterVertically) {
                                Box(Modifier.size(42.dp).background(Color(0xFFEAF0DC), RoundedCornerShape(13.dp)), contentAlignment = androidx.compose.ui.Alignment.Center) {
                                    Text("${(unitIndex + 1).toString().padStart(2, '0')}", color = CourseOlive, fontWeight = FontWeight.Black)
                                }
                                Spacer(Modifier.width(12.dp))
                                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(3.dp)) {
                                    Text(currentUnit.title, fontWeight = FontWeight.Bold, color = CourseInk, fontSize = 17.sp)
                                    Text(currentUnit.description, color = CourseInk.copy(alpha = .72f), fontSize = 13.sp, lineHeight = 18.sp)
                                }
                                Icon(Icons.Default.School, contentDescription = null, tint = CourseOlive)
                            }
                            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
                                Text("${currentUnit.lessons.size} lecciones", color = CourseOlive, fontWeight = FontWeight.SemiBold, fontSize = 12.sp)
                                Text("$doneCount completadas", color = CourseInk.copy(alpha = .6f), fontSize = 12.sp)
                            }
                            LinearProgressIndicator(progress = { doneCount.toFloat() / total }, modifier = Modifier.fillMaxWidth().height(6.dp), color = CourseOlive, trackColor = Color(0xFFE9EDDF))
                            Text("Explorar unidad  →", color = CourseOlive, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                        }
                    }
                }
            }
        } else if (lesson == null) {
            item {
                TextButton(onClick = { unit = null }) { Text("← Volver a unidades") }
                Text(unit?.title.orEmpty(), fontSize = 25.sp, fontWeight = FontWeight.Bold, color = CourseInk)
                Text(unit?.description.orEmpty(), color = CourseInk.copy(alpha = .7f))
            }
            unit?.lessons?.forEach { currentLesson ->
                item(key = currentLesson.id) {
                    val done = currentLesson.id in completedLessons
                    Card(
                        modifier = Modifier.fillMaxWidth().clickable {
                            lesson = currentLesson
                            explanationPage = 0
                            questionIndex = -1
                            selectedAnswer = -1
                            correctCount = 0
                            finished = false
                            activeWord = null
                            spokenAttempt = null
                            speechRecognitionMessage = null
                        },
                        colors = CardDefaults.cardColors(containerColor = Color.White),
                        shape = RoundedCornerShape(19.dp),
                        border = BorderStroke(1.dp, CourseOlive.copy(alpha = .10f)),
                        elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
                    ) {
                        Row(Modifier.fillMaxWidth().padding(16.dp), verticalAlignment = androidx.compose.ui.Alignment.CenterVertically) {
                            Box(Modifier.size(42.dp).background(if(done) Color(0xFFE5F1DD) else Color(0xFFFFF0DF), RoundedCornerShape(13.dp)), contentAlignment = androidx.compose.ui.Alignment.Center) {
                                Icon(if(done) Icons.Default.CheckCircle else Icons.Default.PlayCircle, contentDescription = null, tint = if(done) CourseOlive else CourseOrange, modifier = Modifier.size(25.dp))
                            }
                            Spacer(Modifier.width(12.dp))
                            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                                Text("📖 " + currentLesson.title, fontWeight = FontWeight.Bold, color = CourseInk, fontSize = 16.sp)
                                Text(currentLesson.objective, color = CourseInk.copy(alpha = .7f), fontSize = 13.sp, lineHeight = 18.sp)
                                Text(if (done) "COMPLETADA · PUEDES REPASAR" else "LECCIÓN DISPONIBLE", color = CourseOlive, fontWeight = FontWeight.Bold, fontSize = 10.sp, letterSpacing = .5.sp)
                            }
                            Text("›", color = CourseOlive, fontSize = 26.sp, fontWeight = FontWeight.Bold)
                        }
                    }
                }
            }
        } else {
            val current = lesson!!
            item {
                TextButton(onClick = { resetLesson() }) { Text("← Volver a lecciones") }
                Text("$level · ${current.title}", fontSize = 25.sp, fontWeight = FontWeight.Bold, color = CourseInk)
                Text(current.objective, color = CourseInk.copy(alpha = .75f))
            }
            if (questionIndex == -1 && !finished) {
                val explanationCards = run {
                    val paragraphs = current.explanation.trim().split(Regex("\\n\\s*\\n+")).map { it.trim() }.filter { it.isNotBlank() }
                    if (paragraphs.size <= 1) {
                        val sentences = current.explanation.trim().split(Regex("(?<=[.!?])\\s+")).filter { it.isNotBlank() }
                        if (sentences.size <= 3) sentences else sentences.chunked(kotlin.math.ceil(sentences.size / 3.0).toInt()).map { it.joinToString(" ") }
                    } else {
                        (0 until 3).map { page ->
                            paragraphs.filterIndexed { index, _ -> (index * 3 / paragraphs.size).coerceAtMost(2) == page }.joinToString("\\n\\n")
                        }.filter { it.isNotBlank() }
                    }
                }
                if (explanationPage < explanationCards.size) {
                    item {
                        Text("APRENDE · PASO A PASO", color = CourseOlive, fontWeight = FontWeight.Bold, letterSpacing = 1.sp)
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                            repeat(explanationCards.size) { index ->
                                Box(Modifier.weight(1f).height(5.dp).background(if (index <= explanationPage) CourseOlive else CourseOlive.copy(alpha = .16f), RoundedCornerShape(8.dp)))
                            }
                        }
                        Card(
                            modifier = Modifier.fillMaxWidth(),
                            colors = CardDefaults.cardColors(containerColor = Color.White),
                            shape = RoundedCornerShape(24.dp),
                            border = BorderStroke(1.dp, CourseOlive.copy(alpha = .14f)),
                            elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
                        ) {
                            Column(Modifier.fillMaxWidth().padding(20.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
                                Text("IDEA ${explanationPage + 1} DE ${explanationCards.size}", color = CourseOlive, fontWeight = FontWeight.Bold, fontSize = 11.sp, letterSpacing = 1.sp)
                                Text(
                                    listOf("La idea principal", "Las formas que debes conocer", "Cómo usarlo al hablar")[explanationPage.coerceAtMost(2)],
                                    color = CourseInk, fontWeight = FontWeight.Bold, fontSize = 20.sp
                                )
                                Text(explanationCards[explanationPage], color = CourseInk, lineHeight = 25.sp, fontSize = 16.sp)
                            }
                        }
                        Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                            OutlinedButton(
                                onClick = { explanationPage = (explanationPage - 1).coerceAtLeast(0) },
                                enabled = explanationPage > 0,
                                modifier = Modifier.weight(1f),
                                shape = RoundedCornerShape(16.dp)
                            ) { Text("← Anterior") }
                            GlossyActionButton(
                                text = if (explanationPage < explanationCards.lastIndex) "Siguiente →" else "Ver vocabulario",
                                onClick = { if (explanationPage < explanationCards.lastIndex) explanationPage++ else explanationPage = explanationCards.size },
                                modifier = Modifier.weight(1.5f),
                                icon = Icons.Default.PlayCircle
                            )
                        }
                    }
                } else {
                    item { Text("📚 Vocabulario", fontSize = 19.sp, fontWeight = FontWeight.Bold, color = CourseInk) }
                }
                if (explanationPage >= explanationCards.size) {
                current.vocabulary.forEach { word ->
                    item(key = "vocab-${word.word}") {
                        val isActive = activeWord == word.word
                        Card(
                            modifier = Modifier.fillMaxWidth().clickable {
                                activeWord = word.word
                                playCourseWord(context, speech, word.word)
                            },
                            colors = CardDefaults.cardColors(
                                containerColor = if (isActive) Color(0xFFF0F5E3) else Color.White
                            ),
                            border = BorderStroke(
                                if (isActive) 1.5.dp else 1.dp,
                                if (isActive) CourseOlive.copy(alpha = .65f) else CourseOlive.copy(alpha = .12f)
                            ),
                            shape = RoundedCornerShape(20.dp),
                            elevation = CardDefaults.cardElevation(defaultElevation = if (isActive) 4.dp else 1.dp)
                        ) {
                            Row(
                                Modifier.fillMaxWidth().padding(start = 17.dp, top = 15.dp, bottom = 15.dp, end = 12.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(5.dp)) {
                                    Text(word.word, fontWeight = FontWeight.Bold, fontSize = 21.sp, color = CourseInk)
                                    Text(word.meaning, color = CourseInk.copy(alpha = .82f), fontSize = 16.sp)
                                    if (word.pronunciation.isNotBlank()) {
                                        Text("Cómo suena: ${word.pronunciation}", color = CourseOlive, fontSize = 13.sp, fontWeight = FontWeight.Medium)
                                    }
                                    Text(if (isPolFonSoundUnit(word.word)) "Muestra de pronunciación en PolFon" else if (isActive) "Reproduciendo / toca para repetir" else "Toca la tarjeta para escuchar", color = CourseInk.copy(alpha = .55f), fontSize = 11.sp)
                                }
                                CourseSoundButton(onClick = {
                                    activeWord = word.word
                                    playCourseWord(context, speech, word.word)
                                })
                            }
                        }
                    }
                }
                item {
                    Text("💬 Ejemplos", fontSize = 19.sp, fontWeight = FontWeight.Bold, color = CourseInk)
                    Text("Escucha la frase completa y relaciona su significado.", color = CourseInk.copy(alpha = .65f), fontSize = 13.sp)
                }
                current.examples.forEach { example ->
                    item(key = "example-${example.polish}") {
                        Card(
                            modifier = Modifier.fillMaxWidth(),
                            colors = CardDefaults.cardColors(containerColor = Color.White),
                            border = BorderStroke(1.dp, CourseOlive.copy(alpha = .12f)),
                            shape = RoundedCornerShape(18.dp)
                        ) {
                            Row(
                                Modifier.fillMaxWidth().padding(16.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(5.dp)) {
                                    Text(example.polish, fontWeight = FontWeight.Bold, color = CourseInk, fontSize = 17.sp)
                                    Text(example.translation, color = CourseInk.copy(alpha = .78f))
                                    if (example.pronunciation.isNotBlank()) Text("Pronunciación: ${example.pronunciation}", color = CourseOlive, fontSize = 12.sp)
                                }
                                CourseSoundButton(onClick = {
                                    playCourseWord(context, speech, example.polish)
                                })
                            }
                        }
                    }
                }
                item {
                    val practicePhrase = current.examples.firstOrNull()?.polish ?: current.vocabulary.firstOrNull()?.word.orEmpty()
                    if (practicePhrase.isNotBlank()) {
                        Card(
                            modifier = Modifier.fillMaxWidth(),
                            colors = CardDefaults.cardColors(containerColor = Color(0xFFEAF0DC)),
                            shape = RoundedCornerShape(20.dp)
                        ) {
                            Column(Modifier.padding(16.dp), verticalArrangement = Arrangement.spacedBy(9.dp)) {
                                Text("🎯 TU TURNO: HABLA EN POLACO", color = CourseOlive, fontWeight = FontWeight.Bold, fontSize = 11.sp, letterSpacing = .8.sp)
                                Text("Escucha la frase y repítela en voz alta.", color = CourseInk, fontSize = 13.sp)
                                Text(practicePhrase, color = CourseInk, fontWeight = FontWeight.Bold, fontSize = 18.sp)
                                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), verticalAlignment = Alignment.CenterVertically) {
                                    Button(
                                        onClick = {
                                            val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                                                putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                                                putExtra(RecognizerIntent.EXTRA_LANGUAGE, "pl-PL")
                                                putExtra(RecognizerIntent.EXTRA_PROMPT, "Powtórz zdanie po polsku")
                                            }
                                            try { speakingLauncher.launch(intent) } catch (_: Exception) {
                                                speechRecognitionMessage = "El reconocimiento de voz no está disponible en este dispositivo."
                                            }
                                        },
                                        colors = ButtonDefaults.buttonColors(containerColor = Color(0xFFDDF2EC), contentColor = Color(0xFF287C72)),
                                        shape = RoundedCornerShape(50),
                                        elevation = ButtonDefaults.buttonElevation(defaultElevation = 0.dp, pressedElevation = 0.dp)
                                    ) {
                                        Icon(Icons.Default.Mic, contentDescription = null)
                                        Spacer(Modifier.width(6.dp))
                                        Text("Practicar con micrófono")
                                    }
                                    IconButton(onClick = { if (!PolishDialogueAudio.play(context, practicePhrase)) speech?.speak(practicePhrase, TextToSpeech.QUEUE_FLUSH, null, "speak-practice") }) {
                                        Icon(Icons.Default.VolumeUp, contentDescription = "Escuchar frase", tint = CourseOlive)
                                    }
                                }
                                spokenAttempt?.let {
                                    Text("El dispositivo ha reconocido:", color = CourseOlive, fontWeight = FontWeight.SemiBold, fontSize = 12.sp)
                                    Text(it, color = CourseInk)
                                }
                                speechRecognitionMessage?.let { Text(it, color = Color(0xFFB34B35), fontSize = 12.sp) }
                                Text("La transcripción sirve como referencia; no califica con precisión tu acento.", color = CourseInk.copy(alpha = .62f), fontSize = 11.sp)
                            }
                        }
                    }
                }
                item {
                    GlossyActionButton(text = "Comenzar ejercicios", onClick = { questionIndex = 0 }, modifier = Modifier.fillMaxWidth(), icon = Icons.Default.PlayCircle)
                }
                }
            } else if (finished) {
                item { Text("¡Lección completada!", fontSize = 25.sp, fontWeight = FontWeight.Bold, color = CourseOlive) }
                item { Text("Respuestas correctas: $correctCount de ${current.questions.size}.", color = CourseInk) }
                item {
                    val alreadyDone = current.id in completedLessons
                    GlossyActionButton(text = if (alreadyDone) "Volver · XP ya recibido" else "Guardar progreso · +20 XP", onClick = { if (!alreadyDone) scope.launch { progressStore.completeLesson(current.id, 20) }; resetLesson() }, modifier = Modifier.fillMaxWidth(), enabled = true)
                }
            } else {
                val q = current.questions[questionIndex]
                item {
                    LinearProgressIndicator(
                        progress = { (questionIndex + if (selectedAnswer >= 0) 1 else 0).toFloat() / current.questions.size },
                        modifier = Modifier.fillMaxWidth(),
                        color = CourseOlive
                    )
                    Text("Pregunta ${questionIndex + 1} de ${current.questions.size}", color = CourseOlive, fontWeight = FontWeight.Bold)
                    Text(q.question, fontSize = 21.sp, fontWeight = FontWeight.Bold, color = CourseInk)
                }
                q.options.forEachIndexed { index, option ->
                    item {
                        Card(
                            modifier = Modifier.fillMaxWidth().clickable(enabled = selectedAnswer == -1) {
                                selectedAnswer = index
                                if (index == q.correct) correctCount++
                            },
                            colors = CardDefaults.cardColors(
                                containerColor = if (selectedAnswer == index) {
                                    if (index == q.correct) Color(0xFFE1F2D8) else Color(0xFFFBE4DF)
                                } else Color.White
                            ),
                            shape = RoundedCornerShape(14.dp)
                        ) {
                            Text(option, Modifier.fillMaxWidth().padding(16.dp), color = CourseInk, fontWeight = FontWeight.Medium)
                        }
                    }
                }
                if (selectedAnswer >= 0) {
                    item {
                        Text(if (selectedAnswer == q.correct) "¡Correcto!" else "La respuesta correcta es: ${q.options.getOrNull(q.correct).orEmpty()}", color = CourseOlive, fontWeight = FontWeight.Bold)
                        Text(q.explanation, color = CourseInk.copy(alpha = .8f))
                    }
                    item {
                        GlossyActionButton(text = if (questionIndex < current.questions.lastIndex) "Siguiente pregunta" else "Ver resultado", onClick = { if (questionIndex < current.questions.lastIndex) { questionIndex++; selectedAnswer = -1 } else finished = true }, modifier = Modifier.fillMaxWidth(), icon = Icons.Default.PlayCircle)
                    }
                }
            }
        }
    }
}
