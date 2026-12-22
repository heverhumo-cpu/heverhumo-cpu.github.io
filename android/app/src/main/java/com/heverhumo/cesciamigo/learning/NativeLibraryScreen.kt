package com.heverhumo.cesciamigo.learning

import android.content.Intent
import android.net.Uri
import android.speech.RecognizerIntent
import android.speech.tts.TextToSpeech
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.itemsIndexed
import androidx.compose.material3.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.VolumeUp
import androidx.compose.runtime.*
import com.heverhumo.cesciamigo.progress.ProgressStore
import kotlinx.coroutines.launch
import java.util.Locale
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.platform.LocalContext
import org.json.JSONArray
import org.json.JSONObject

private val LibraryInk = Color(0xFF243126)
private val LibraryOlive = Color(0xFF687B35)
private val LibraryOrange = Color(0xFFFF8A24)

private data class LibraryQuiz(
    val question: String,
    val options: List<String>,
    val answer: Int,
    val explanation: String = ""
)

private data class LibraryCardData(
    val title: String,
    val subtitle: String = "",
    val body: String = "",
    val details: List<String> = emptyList(),
    val audioPhrase: String? = null,
    val quizzes: List<LibraryQuiz> = emptyList()
)

@Composable
fun NativeLibraryScreen(modifier: Modifier = Modifier, progressStore: ProgressStore) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()
    var speech by remember { mutableStateOf<TextToSpeech?>(null) }
    DisposableEffect(context) {
        var engine: TextToSpeech? = null
        engine = TextToSpeech(context) { status ->
            if (status == TextToSpeech.SUCCESS) engine?.language = Locale("pl", "PL")
        }
        speech = engine
        onDispose { speech?.stop(); speech?.shutdown(); speech = null }
    }
    val progress by progressStore.progress.collectAsState(initial = com.heverhumo.cesciamigo.progress.LearningProgress(0, emptySet()))
    val assets = remember {
        fun read(name: String): JSONObject = JSONObject(
            context.assets.open(name).bufferedReader(Charsets.UTF_8).use { it.readText() }
        )
        mapOf(
            "grammar" to read("grammar.json"),
            "communication" to read("communication.json"),
            "world" to read("poland-world.json"),
            "regions" to read("poland-regions.json"),
            "verbs" to read("verbs.json")
        ) + ("stories" to JSONObject().put("items", JSONArray(
            context.assets.open("stories.json").bufferedReader(Charsets.UTF_8).use { it.readText() }
        )))
    }
    var section by remember { mutableStateOf("Gramática") }
    var level by remember { mutableStateOf("A0") }
    var expanded by remember { mutableIntStateOf(-1) }
    val answers = remember { mutableStateMapOf<String, Int>() }
    val checked = remember { mutableStateMapOf<String, Boolean>() }
    val writingDrafts = remember { mutableStateMapOf<String, String>() }
    val writingChecked = remember { mutableStateMapOf<String, Boolean>() }
    var spokenAttempt by remember { mutableStateOf<String?>(null) }
    var speakingError by remember { mutableStateOf<String?>(null) }
    val speakingLauncher = rememberLauncherForActivityResult(ActivityResultContracts.StartActivityForResult()) { result ->
        spokenAttempt = result.data?.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS)?.firstOrNull()
        speakingError = if (spokenAttempt == null) "No se reconoció la frase. Puedes intentarlo de nuevo." else null
    }
    val sections = listOf("Gramática", "Historias", "Comunicación", "Verbos", "Polonia")
    val levels = listOf("A0", "A1", "A2", "B1", "B2")

    val cards = remember(section, level, assets) {
        val result = mutableListOf<LibraryCardData>()
        when (section) {
            "Gramática" -> {
                val root = assets.getValue("grammar")
                listOf("levels", "extensions").forEach { group ->
                    val lessons = root.optJSONObject(group)?.optJSONArray(level) ?: JSONArray()
                    for (i in 0 until lessons.length()) {
                        val item = lessons.optJSONObject(i) ?: continue
                        val examples = mutableListOf<String>()
                        val ex = item.optJSONArray("ex") ?: JSONArray()
                        for (j in 0 until ex.length()) {
                            val pair = ex.optJSONArray(j) ?: continue
                            examples += pair.optString(0) + " — " + pair.optString(1)
                        }
                        val options = item.optJSONArray("o") ?: JSONArray()
                        val choices = (0 until options.length()).map { options.optString(it) }
                        val question = item.optString("q")
                        val quiz = if (question.isNotBlank() && choices.isNotEmpty())
                            listOf(LibraryQuiz(question, choices, item.optInt("a", -1), item.optString("why")))
                        else emptyList()
                        result += LibraryCardData(
                            title = item.optString("t"),
                            subtitle = item.optString("cat"),
                            body = item.optString("g"),
                            details = examples + listOfNotNull(
                                item.optString("tip").takeIf { it.isNotBlank() }
                            ),
                            quizzes = quiz
                        )
                    }
                }
            }
            "Historias" -> {
                val items = assets.getValue("stories").optJSONArray("items") ?: JSONArray()
                for (i in 0 until items.length()) {
                    val item = items.optJSONObject(i) ?: continue
                    if (item.optString("level") != level) continue
                    val paragraphs = item.optJSONArray("paragraphs") ?: JSONArray()
                    val vocab = item.optJSONArray("vocab") ?: JSONArray()
                    val details = mutableListOf<String>()
                    for (j in 0 until paragraphs.length()) details += paragraphs.optString(j)
                    for (j in 0 until vocab.length()) {
                        val word = vocab.optJSONArray(j) ?: continue
                        details += word.optString(0) + " — " + word.optString(1) + " · " + word.optString(2)
                    }
                    val quizzes = mutableListOf<LibraryQuiz>()
                    val questions = item.optJSONArray("questions") ?: JSONArray()
                    for (j in 0 until questions.length()) {
                        val q = questions.optJSONObject(j) ?: continue
                        val opts = q.optJSONArray("o") ?: JSONArray()
                        quizzes += LibraryQuiz(
                            q.optString("q"),
                            (0 until opts.length()).map { opts.optString(it) },
                            q.optInt("a", -1),
                            q.optString("e")
                        )
                    }
                    result += LibraryCardData(
                        item.optString("title"),
                        item.optString("topic") + " · " + item.optString("duration"),
                        details = details,
                        quizzes = quizzes
                    )
                }
            }
            "Comunicación" -> {
                val data = assets.getValue("communication").optJSONObject("levels")?.optJSONObject(level)
                if (data != null) {
                    val listen = data.optJSONArray("listen") ?: JSONArray()
                    for (i in 0 until listen.length()) {
                        val item = listen.optJSONObject(i) ?: continue
                        val opts = item.optJSONArray("options") ?: JSONArray()
                        val choices = (0 until opts.length()).map { opts.optString(it) }
                        result += LibraryCardData(
                            "Escucha · " + item.optString("pl"),
                            item.optString("es"),
                            "Escucha la frase, identifica su significado y selecciona la traducción correcta.",
                            audioPhrase = item.optString("pl").takeIf { it.isNotBlank() },
                            quizzes = listOf(LibraryQuiz(
                                "¿Qué significa esta expresión?",
                                choices,
                                choices.indexOf(item.optString("es")),
                                "La traducción correcta es: " + item.optString("es")
                            ))
                        )
                    }
                    val speak = data.optJSONObject("speak")
                    if (speak != null) result += LibraryCardData(
                        "Práctica oral", speak.optString("hint"),
                        speak.optString("question"),
                        listOf("Repite: " + speak.optString("repeat")),
                        audioPhrase = speak.optString("repeat").takeIf { it.isNotBlank() }
                    )
                    val write = data.optJSONObject("write")
                    if (write != null) result += LibraryCardData(
                        "Expresión escrita", write.optString("prompt"),
                        "",
                        listOf("Objetivo orientativo: " + write.optInt("minimum") + " palabras", "Modelo: " + write.optString("model"))
                    )
                }
            }
            "Verbos" -> {
                val root = assets.getValue("verbs")
                val people = root.optJSONArray("people") ?: JSONArray()
                val catalog = root.optJSONObject("levels")?.optJSONArray(level) ?: JSONArray()
                for (i in 0 until catalog.length()) {
                    val verb = catalog.optJSONObject(i) ?: continue
                    val forms = verb.optJSONArray("p") ?: JSONArray()
                    val conjugations = mutableListOf<String>()
                    for (j in 0 until minOf(forms.length(), people.length())) {
                        conjugations += people.optString(j) + " → " + forms.optString(j)
                    }
                    val note = verb.optString("note").takeIf { it.isNotBlank() }
                    result += LibraryCardData(
                        verb.optString("v"),
                        verb.optString("m") + " · presente",
                        verb.optString("ex") + " — " + verb.optString("tr"),
                        conjugations + listOfNotNull(note),
                        audioPhrase = verb.optString("ex").takeIf { it.isNotBlank() }
                    )
                }
            }
            "Polonia" -> {
                val world = assets.getValue("world")
                val places = world.optJSONArray("places") ?: JSONArray()
                for (i in 0 until places.length()) {
                    val p = places.optJSONObject(i) ?: continue
                    result += LibraryCardData(
                        p.optString("name") + " · " + p.optString("pl"),
                        p.optString("tag"), p.optString("goal"),
                        listOf(p.optString("line") + " — " + p.optString("es"), p.optString("pron"))
                    )
                }
                val regions = assets.getValue("regions")
                val keys = regions.keys()
                while (keys.hasNext()) {
                    val key = keys.next()
                    val r = regions.optJSONArray(key) ?: continue
                    result += LibraryCardData(
                        r.optString(0) + " · " + r.optString(1),
                        r.optString(2), r.optString(4), listOf(r.optString(3), r.optString(5))
                    )
                }

                val vocabulary = world.optJSONArray("vocabulary") ?: JSONArray()
                for (i in 0 until vocabulary.length()) {
                    val word = vocabulary.optJSONArray(i) ?: continue
                    result += LibraryCardData(
                        word.optString(2) + " · " + word.optString(3),
                        word.optString(0) + " " + word.optString(1),
                        "Pronunciación aproximada: " + word.optString(4),
                        audioPhrase = word.optString(2).takeIf { it.isNotBlank() }
                    )
                }

                val cases = world.optJSONArray("cases") ?: JSONArray()
                for (i in 0 until cases.length()) {
                    val item = cases.optJSONArray(i) ?: continue
                    result += LibraryCardData(
                        "Caso: " + item.optString(1) + " · " + item.optString(0),
                        "Gramática polaca",
                        item.optString(2),
                        listOf(
                            item.optString(3) + " — " + item.optString(4),
                            item.optString(5),
                            item.optString(6),
                            item.optString(7),
                            item.optString(8)
                        )
                    )
                }

                val grammarQuestions = world.optJSONArray("grammarQuestions") ?: JSONArray()
                for (i in 0 until grammarQuestions.length()) {
                    val q = grammarQuestions.optJSONObject(i) ?: continue
                    val opts = q.optJSONArray("opts") ?: JSONArray()
                    result += LibraryCardData(
                        "Reto de casos · ${i + 1}",
                        "Gramática aplicada",
                        "Selecciona la forma correcta para completar la frase.",
                        quizzes = listOf(LibraryQuiz(
                            q.optString("q"),
                            (0 until opts.length()).map { opts.optString(it) },
                            q.optInt("a", -1),
                            q.optString("why")
                        ))
                    )
                }

                val worldStories = world.optJSONArray("stories") ?: JSONArray()
                for (i in 0 until worldStories.length()) {
                    val story = worldStories.optJSONObject(i) ?: continue
                    val opts = story.optJSONArray("opts") ?: JSONArray()
                    result += LibraryCardData(
                        story.optString("title"),
                        "Historia breve · Polonia",
                        story.optString("pl"),
                        listOf(
                            story.optString("es"),
                            "Pronunciación: " + story.optString("say")
                        ),
                        quizzes = listOf(LibraryQuiz(
                            story.optString("q"),
                            (0 until opts.length()).map { opts.optString(it) },
                            story.optInt("a", -1),
                            "Comprueba la respuesta en la traducción de la historia."
                        ))
                    )
                }

                val conversations = world.optJSONObject("conversations") ?: JSONObject()
                val conversationKeys = conversations.keys()
                while (conversationKeys.hasNext()) {
                    val conversationKey = conversationKeys.next()
                    val conversation = conversations.optJSONObject(conversationKey) ?: continue
                    val turns = conversation.optJSONArray("turns") ?: JSONArray()
                    for (i in 0 until turns.length()) {
                        val turn = turns.optJSONObject(i) ?: continue
                        val turnLevel = turn.optString("level", "A1")
                        if (turnLevel != level) continue
                        val options = turn.optJSONArray("opts") ?: JSONArray()
                        val choices = mutableListOf<String>()
                        var correctIndex = -1
                        for (j in 0 until options.length()) {
                            val option = options.optJSONArray(j) ?: continue
                            choices += option.optString(0) + " — " + option.optString(1)
                            if (option.optInt(2) == 1) correctIndex = choices.lastIndex
                        }
                        result += LibraryCardData(
                            conversation.optString("name") + " · " + (i + 1),
                            "Diálogo práctico · ${level}",
                            turn.optString("pl") + "\\n" + turn.optString("es"),
                            listOfNotNull(turn.optString("reply").takeIf { it.isNotBlank() }),
                            audioPhrase = turn.optString("pl").takeIf { it.isNotBlank() },
                            quizzes = if (choices.isNotEmpty()) listOf(LibraryQuiz(
                                "¿Cómo responderías?",
                                choices,
                                correctIndex,
                                turn.optString("next")
                            )) else emptyList()
                        )
                    }
                }
            }
        }
        result
    }

    Column(modifier.fillMaxSize().padding(horizontal = 16.dp, vertical = 12.dp)) {
        Text("Biblioteca de aprendizaje", fontSize = 25.sp, fontWeight = FontWeight.Bold, color = LibraryInk)
        Text("Contenido original de Cześć Amigo · organizado por nivel", color = LibraryInk.copy(alpha = .7f), fontSize = 13.sp)
        Spacer(Modifier.height(12.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
            sections.forEach { item ->
                FilterChip(selected = section == item, onClick = {
                    section = item
                    expanded = -1
                    answers.clear()
                    checked.clear()
                }, label = { Text(item, fontSize = 11.sp) })
            }
        }
        if (section != "Polonia") {
            Spacer(Modifier.height(8.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                levels.forEach { item ->
                    FilterChip(selected = level == item, onClick = {
                        level = item
                        expanded = -1
                        answers.clear()
                        checked.clear()
                    }, label = { Text(item, fontSize = 11.sp) })
                }
            }
        }
        Text("${cards.size} contenidos", color = LibraryOlive, fontWeight = FontWeight.SemiBold,
            modifier = Modifier.padding(vertical = 8.dp))
        LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp), contentPadding = PaddingValues(bottom = 24.dp)) {
            itemsIndexed(cards) { index, item ->
                val isExpanded = expanded == index
                Card(
                    modifier = Modifier.fillMaxWidth().clickable { expanded = if (isExpanded) -1 else index },
                    colors = CardDefaults.cardColors(containerColor = Color.White)
                ) {
                    Column(Modifier.padding(15.dp), verticalArrangement = Arrangement.spacedBy(8.dp)) {
                        Text(item.title, fontWeight = FontWeight.Bold, color = LibraryInk, fontSize = 16.sp)
                        if (item.subtitle.isNotBlank()) Text(item.subtitle, color = LibraryOlive, fontSize = 12.sp)
                        if (item.body.isNotBlank()) Text(
                            item.body, color = LibraryInk.copy(alpha = .82f), fontSize = 13.sp,
                            maxLines = if (isExpanded) Int.MAX_VALUE else 3
                        )
                        if (item.audioPhrase != null) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                IconButton(onClick = {
                                    item.audioPhrase?.let { phrase ->
                                        val soundId = PolFonAudio.soundIdFor(phrase)
                                        if (soundId != null) {
                                            PolishDialogueAudio.stop()
                                            PolFonAudio.play(context, soundId) {
                                                runCatching {
                                                    context.startActivity(Intent(Intent.ACTION_VIEW, Uri.parse("https://polfon.upol.cz/?sound=$soundId")))
                                                }
                                            }
                                        } else {
                                            PolFonAudio.stop()
                                            if (!PolishDialogueAudio.play(context, phrase)) {
                                                speech?.speak(phrase, TextToSpeech.QUEUE_FLUSH, null, "library-audio")
                                            }
                                        }
                                    }
                                }) {
                                    Icon(Icons.Default.VolumeUp, contentDescription = "Escuchar pronunciación en polaco", tint = LibraryOlive)
                                }
                                Text("Escuchar audio original", color = LibraryOlive, fontSize = 12.sp)
                            }
                        }
                        if (isExpanded) {
                            if (section == "Comunicación" && item.title == "Práctica oral") {
                                Text(item.body, color = LibraryInk, fontSize = 14.sp, lineHeight = 21.sp)
                                Button(
                                    onClick = {
                                        val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                                            putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                                            putExtra(RecognizerIntent.EXTRA_LANGUAGE, "pl-PL")
                                            putExtra(RecognizerIntent.EXTRA_PROMPT, "Powtórz zdanie po polsku")
                                        }
                                        try { speakingLauncher.launch(intent); speakingError = null }
                                        catch (_: Exception) { speakingError = "El reconocimiento de voz no está disponible en este dispositivo." }
                                    },
                                    colors = ButtonDefaults.buttonColors(containerColor = LibraryOrange, contentColor = Color.White)
                                ) { Text("🎙 Practicar con micrófono") }
                                spokenAttempt?.let {
                                    Text("El dispositivo ha reconocido:", color = LibraryOlive, fontWeight = FontWeight.SemiBold, fontSize = 12.sp)
                                    Text(it, color = LibraryInk)
                                }
                                speakingError?.let { Text(it, color = Color(0xFFB54735), fontSize = 12.sp) }
                                Text("La transcripción sirve como referencia; no evalúa con precisión tu acento ni tu pronunciación.", color = LibraryInk.copy(alpha = .62f), fontSize = 11.sp)
                                item.details.forEach { detail -> Text(detail, color = LibraryInk.copy(alpha = .78f), fontSize = 13.sp) }
                            } else if (section == "Comunicación" && item.title == "Expresión escrita") {
                                val writeKey = "${level}_writing"
                                val draft = writingDrafts[writeKey].orEmpty()
                                val wordCount = draft.trim().split(Regex("\\s+")).count { it.isNotBlank() }
                                val minimum = Regex("\\d+").find(item.details.firstOrNull().orEmpty())?.value?.toIntOrNull() ?: 1
                                Text(item.subtitle, color = LibraryInk, fontWeight = FontWeight.SemiBold, fontSize = 14.sp)
                                OutlinedTextField(
                                    value = draft,
                                    onValueChange = { writingDrafts[writeKey] = it; writingChecked[writeKey] = false },
                                    modifier = Modifier.fillMaxWidth(),
                                    minLines = 5,
                                    label = { Text("Escribe tu respuesta en polaco") },
                                    placeholder = { Text("Empieza a escribir aquí…") }
                                )
                                Text("$wordCount / $minimum palabras como referencia", color = if (wordCount >= minimum) LibraryOlive else LibraryInk.copy(alpha = .65f), fontSize = 12.sp)
                                Button(
                                    onClick = { writingChecked[writeKey] = true },
                                    enabled = draft.isNotBlank(),
                                    colors = ButtonDefaults.buttonColors(containerColor = LibraryOrange, contentColor = Color.White)
                                ) { Text("Revisar extensión") }
                                if (writingChecked[writeKey] == true) {
                                    Text(
                                        if (wordCount >= minimum) "Has alcanzado la extensión orientativa. Revisa también los criterios de la actividad."
                                        else "Tu texto todavía está por debajo de la extensión orientativa. Puedes ampliarlo.",
                                        color = if (wordCount >= minimum) LibraryOlive else Color(0xFFB54735),
                                        fontSize = 13.sp,
                                        fontWeight = FontWeight.SemiBold
                                    )
                                }
                                item.details.filter { it.startsWith("Objetivo") }.forEach { detail ->
                                    Text(detail, color = LibraryInk.copy(alpha = .7f), fontSize = 12.sp)
                                }
                                val writingModel = item.details.firstOrNull { it.startsWith("Modelo:") }
                                var showWritingModel by remember(writeKey) { mutableStateOf(false) }
                                if (writingModel != null) {
                                    TextButton(onClick = { showWritingModel = !showWritingModel }) {
                                        Text(if (showWritingModel) "Ocultar ejemplo" else "Ver ejemplo orientativo")
                                    }
                                    if (showWritingModel) Text(
                                        writingModel.removePrefix("Modelo:").trim(),
                                        color = LibraryInk.copy(alpha = .78f),
                                        fontSize = 13.sp,
                                        lineHeight = 20.sp
                                    )
                                }
                            } else {
                            item.details.forEach { detail ->
                                Text(detail, color = LibraryInk.copy(alpha = .78f), fontSize = 13.sp)
                            }
                            item.quizzes.forEachIndexed { quizIndex, quiz ->
                                val key = "${section}_${level}_${index}_${item.title}_${quizIndex}"
                                val activityId = key.lowercase().replace(Regex("[^a-z0-9]+"), "_").trim('_')
                                val activityCompleted = activityId in progress.completedActivities
                                Divider(color = LibraryOlive.copy(alpha = .18f))
                                Text("Comprueba lo que has aprendido", color = LibraryOlive, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                                Text(quiz.question, color = LibraryInk, fontWeight = FontWeight.SemiBold, fontSize = 14.sp)
                                quiz.options.forEachIndexed { optionIndex, option ->
                                    val selected = answers[key] == optionIndex
                                    Row(
                                        Modifier.fillMaxWidth().clickable(enabled = checked[key] != true) {
                                            answers[key] = optionIndex
                                        }.padding(vertical = 5.dp),
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        RadioButton(
                                            selected = selected,
                                            onClick = { if (checked[key] != true) answers[key] = optionIndex },
                                            enabled = checked[key] != true
                                        )
                                        Text(option, color = LibraryInk, fontSize = 13.sp)
                                    }
                                }
                                Button(
                                    onClick = {
                                        checked[key] = true
                                        if (answers[key] == quiz.answer && !activityCompleted) {
                                            scope.launch { progressStore.completeActivity(activityId, 5) }
                                        }
                                    },
                                    enabled = answers.containsKey(key) && checked[key] != true,
                                    colors = ButtonDefaults.buttonColors(containerColor = LibraryOrange, contentColor = Color.White)
                                ) { Text("Comprobar") }
                                if (checked[key] == true) {
                                    val correct = answers[key] == quiz.answer
                                    Text(
                                        if (correct) if (activityCompleted) "¡Correcto! · XP ya recibido" else "¡Correcto! · +5 XP" else "No es esa respuesta. Revisa la explicación.",
                                        color = if (correct) LibraryOlive else Color(0xFFB54735),
                                        fontWeight = FontWeight.Bold,
                                        fontSize = 13.sp
                                    )
                                    if (quiz.explanation.isNotBlank()) Text(quiz.explanation, color = LibraryInk.copy(alpha = .75f), fontSize = 12.sp)
                                    TextButton(onClick = { answers.remove(key); checked.remove(key) }) { Text("Volver a intentarlo") }
                                }
                            }
                            }
                        } else if (item.details.isNotEmpty() || item.quizzes.isNotEmpty()) {
                            TextButton(
                                onClick = { expanded = index },
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Text(
                                    if (section == "Gramática") "Ver explicación →"
                                    else if (item.quizzes.isNotEmpty()) "Abrir actividad →"
                                    else "Ver contenido →",
                                    color = LibraryOlive,
                                    fontSize = 13.sp
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}
