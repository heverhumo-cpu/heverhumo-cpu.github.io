package com.heverhumo.cesciamigo.learning

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.*
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.VolumeUp
import androidx.compose.runtime.*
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

private data class LibraryCardData(
    val title: String,
    val subtitle: String = "",
    val body: String = "",
    val details: List<String> = emptyList(),
    val audioPhrase: String? = null
)

@Composable
fun NativeLibraryScreen(modifier: Modifier = Modifier) {
    val context = LocalContext.current
    val assets = remember {
        fun read(name: String): JSONObject = JSONObject(
            context.assets.open(name).bufferedReader(Charsets.UTF_8).use { it.readText() }
        )
        mapOf(
            "grammar" to read("grammar.json"),
            "communication" to read("communication.json"),
            "world" to read("poland-world.json"),
            "regions" to read("poland-regions.json")
        ) + ("stories" to JSONObject().put("items", JSONArray(
            context.assets.open("stories.json").bufferedReader(Charsets.UTF_8).use { it.readText() }
        )))
    }
    var section by remember { mutableStateOf("Gramática") }
    var level by remember { mutableStateOf("A0") }
    var expanded by remember { mutableStateOf(-1) }
    val sections = listOf("Gramática", "Historias", "Comunicación", "Polonia")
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
                        result += LibraryCardData(
                            title = item.optString("t"),
                            subtitle = item.optString("cat"),
                            body = item.optString("g"),
                            details = examples + listOfNotNull(item.optString("tip").takeIf { it.isNotBlank() },
                                item.optString("q").takeIf { it.isNotBlank() }) + choices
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
                    val questions = item.optJSONArray("questions") ?: JSONArray()
                    for (j in 0 until questions.length()) {
                        val q = questions.optJSONObject(j) ?: continue
                        details += q.optString("q") + " " + q.optString("e")
                    }
                    result += LibraryCardData(item.optString("title"), item.optString("topic") + " · " + item.optString("duration"), details = details)
                }
            }
            "Comunicación" -> {
                val data = assets.getValue("communication").optJSONObject("levels")?.optJSONObject(level)
                if (data != null) {
                    val listen = data.optJSONArray("listen") ?: JSONArray()
                    for (i in 0 until listen.length()) {
                        val item = listen.optJSONObject(i) ?: continue
                        val opts = item.optJSONArray("options") ?: JSONArray()
                        result += LibraryCardData(
                            "Escucha · " + item.optString("pl"),
                            item.optString("es"),
                            details = (0 until opts.length()).map { opts.optString(it) },
                            audioPhrase = item.optString("pl").takeIf { it.isNotBlank() }
                        )
                    }
                    val speak = data.optJSONObject("speak")
                    if (speak != null) result += LibraryCardData("Práctica oral", speak.optString("hint"),
                        speak.optString("question"), listOf("Repite: " + speak.optString("repeat")))
                    val write = data.optJSONObject("write")
                    if (write != null) result += LibraryCardData("Expresión escrita", write.optString("prompt"),
                        "Modelo: " + write.optString("model"), listOf("Objetivo orientativo: " + write.optInt("minimum") + " palabras"))
                }
            }
            "Polonia" -> {
                val world = assets.getValue("world")
                val places = world.optJSONArray("places") ?: JSONArray()
                for (i in 0 until places.length()) {
                    val p = places.optJSONObject(i) ?: continue
                    result += LibraryCardData(p.optString("name") + " · " + p.optString("pl"),
                        p.optString("tag"), p.optString("goal"),
                        listOf(p.optString("line") + " — " + p.optString("es"), p.optString("pron")))
                }
                val regions = assets.getValue("regions")
                val keys = regions.keys()
                while (keys.hasNext()) {
                    val key = keys.next()
                    val r = regions.optJSONArray(key) ?: continue
                    result += LibraryCardData(r.optString(0) + " · " + r.optString(1), r.optString(2),
                        r.optString(4), listOf(r.optString(3), r.optString(5)))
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
                FilterChip(selected = section == item, onClick = { section = item; expanded = -1 },
                    label = { Text(item, fontSize = 11.sp) })
            }
        }
        if (section != "Polonia") {
            Spacer(Modifier.height(8.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(4.dp)) {
                levels.forEach { item ->
                    FilterChip(selected = level == item, onClick = { level = item; expanded = -1 },
                        label = { Text(item, fontSize = 11.sp) })
                }
            }
        }
        Text("${cards.size} contenidos", color = LibraryOlive, fontWeight = FontWeight.SemiBold,
            modifier = Modifier.padding(vertical = 8.dp))
        LazyColumn(verticalArrangement = Arrangement.spacedBy(10.dp), contentPadding = PaddingValues(bottom = 24.dp)) {
            items(cards.size) { index ->
                val item = cards[index]
                Card(modifier = Modifier.fillMaxWidth().clickable { expanded = if (expanded == index) -1 else index },
                    colors = CardDefaults.cardColors(containerColor = Color.White)) {
                    Column(Modifier.padding(15.dp), verticalArrangement = Arrangement.spacedBy(6.dp)) {
                        Text(item.title, fontWeight = FontWeight.Bold, color = LibraryInk, fontSize = 16.sp)
                        if (item.subtitle.isNotBlank()) Text(item.subtitle, color = LibraryOlive, fontSize = 12.sp)
                        if (item.body.isNotBlank()) Text(item.body, color = LibraryInk.copy(alpha = .82f), fontSize = 13.sp,
                            maxLines = if (expanded == index) Int.MAX_VALUE else 3)
                        if (item.audioPhrase != null) {
                            Row(verticalAlignment = androidx.compose.ui.Alignment.CenterVertically) {
                                IconButton(onClick = { PolishDialogueAudio.play(context, item.audioPhrase) }) {
                                    Icon(Icons.Default.VolumeUp, contentDescription = "Escuchar pronunciación en polaco", tint = LibraryOlive)
                                }
                                Text("Escuchar audio original", color = LibraryOlive, fontSize = 12.sp)
                            }
                        }
                        if (expanded == index) {
                            item.details.forEach { detail ->
                                Text(detail, color = LibraryInk.copy(alpha = .78f), fontSize = 13.sp)
                            }
                        } else if (item.details.isNotEmpty()) {
                            Text("Toca para ver ejemplos y actividades", color = LibraryOlive, fontSize = 12.sp)
                        }
                    }
                }
            }
        }
    }
}
