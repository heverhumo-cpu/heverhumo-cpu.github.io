package com.heverhumo.cesciamigo

import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.compose.animation.animateContentSize
import androidx.compose.foundation.background
import androidx.compose.foundation.Image
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.*
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.layout.ContentScale
import com.heverhumo.cesciamigo.learning.StarterLessons
import com.heverhumo.cesciamigo.learning.CourseCatalog
import com.heverhumo.cesciamigo.learning.NativeCoursesScreen
import com.heverhumo.cesciamigo.learning.NativeLibraryScreen
import com.heverhumo.cesciamigo.progress.ProgressStore
import com.heverhumo.cesciamigo.account.SupabaseAccountRepository
import com.heverhumo.cesciamigo.account.AccountSession
import com.heverhumo.cesciamigo.missions.MissionsScreen
import com.heverhumo.cesciamigo.passport.PassportScreen
import kotlinx.coroutines.launch
import com.heverhumo.cesciamigo.ui.components.GlossyActionButton

private val Olive = Color(0xFF687B35)
private val Orange = Color(0xFFFF8A24)
private val Cyan = Color(0xFF65C8D0)
private val Ink = Color(0xFF243126)
private val Canvas = Color(0xFFF3F5E9)

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContent { CzescAmigoApp() }
    }
}

@Composable
fun CzescAmigoApp() {
    var selected by remember { mutableStateOf("Inicio") }
    var showStarterLesson by remember { mutableStateOf(false) }
    val context = LocalContext.current
    val progressStore = remember { ProgressStore(context) }
    val accountRepository = remember { SupabaseAccountRepository(context, progressStore) }
    val curriculum = remember { CourseCatalog.load(context) }
    val progress by progressStore.progress.collectAsState(initial = com.heverhumo.cesciamigo.progress.LearningProgress(0, emptySet()))

    MaterialTheme(colorScheme = lightColorScheme(primary = Olive, secondary = Cyan, tertiary = Orange, background = Canvas, surface = Color.White, onSurface = Ink)) {
        Scaffold(
            containerColor = Canvas,
            bottomBar = {
                NavigationBar(containerColor = Color.White) {
                    val tabs = listOf("Inicio", "Misiones", "Cursos", "Biblioteca", "Pasaporte", "Perfil")
                    val icons = listOf(Icons.Default.Home, Icons.Default.Flag, Icons.Default.School, Icons.Default.Book, Icons.Default.Map, Icons.Default.Person)
                    tabs.forEachIndexed { index, tab ->
                        NavigationBarItem(
                            selected = selected == tab,
                            onClick = { selected = tab; showStarterLesson = false },
                            icon = { Icon(icons[index], contentDescription = tab) },
                            label = { Text(tab, fontSize = 10.sp) },
                            colors = NavigationBarItemDefaults.colors(
                                selectedIconColor = Olive,
                                selectedTextColor = Olive,
                                indicatorColor = Color(0xFFE5EDCF),
                                unselectedIconColor = Ink.copy(alpha = .68f),
                                unselectedTextColor = Ink.copy(alpha = .68f)
                            )
                        )
                    }
                }
            }
        ) { padding ->
            when (selected) {
                "Inicio" -> HomeScreen(Modifier.padding(padding), progress.xp, onNavigate = { selected = it })
                "Cursos" -> NativeCoursesScreen(
                    modifier = Modifier.padding(padding),
                    catalog = curriculum,
                    progressStore = progressStore,
                    completedLessons = progress.completedLessons
                )
                "Biblioteca" -> NativeLibraryScreen(Modifier.padding(padding), progressStore)
                "Misiones" -> MissionsScreen(Modifier.padding(padding))
                "Pasaporte" -> PassportScreen(Modifier.padding(padding))
                else -> ProfileScreen(Modifier.padding(padding), progress.xp, progress.completedLessons.count { !it.startsWith("mission-") }, progress.completedActivities.size, progress.completedLessons.count { it.startsWith("mission-") }, progress.passportStamps.size, accountRepository)
            }
        }
    }
}

@Composable
private fun ProfileScreen(modifier: Modifier = Modifier, xp: Int, completed: Int, activities: Int, missions: Int, stamps: Int, accountRepository: SupabaseAccountRepository) {
    val scope = rememberCoroutineScope()
    var session by remember { mutableStateOf<AccountSession?>(null) }
    var email by remember { mutableStateOf("") }
    var password by remember { mutableStateOf("") }
    var nickname by remember { mutableStateOf("") }
    var acceptedTerms by remember { mutableStateOf(false) }
    val uriHandler = LocalUriHandler.current
    var isSignUp by remember { mutableStateOf(false) }
    var busy by remember { mutableStateOf(true) }
    var accountMessage by remember { mutableStateOf("Cargando tu cuenta…") }
    var accountError by remember { mutableStateOf(false) }
    LaunchedEffect(accountRepository) {
        try {
            session = accountRepository.currentSession()
            if (session != null) accountMessage = accountRepository.sync(session!!)
            else accountMessage = "Inicia sesión o crea una cuenta para guardar tu progreso en la nube."
        } catch (error: Exception) {
            accountError = true
            accountMessage = error.message ?: "No se pudo comprobar la cuenta."
        } finally { busy = false }
    }

    LaunchedEffect(session?.userId, xp, completed, activities, missions, stamps) {
        val active = session
        if (active != null && !busy) {
            try {
                accountMessage = accountRepository.sync(active)
                accountError = false
            } catch (error: Exception) {
                accountMessage = error.message ?: "No se pudo sincronizar el progreso."
                accountError = true
            }
        }
    }
    LazyColumn(
        modifier.fillMaxSize(),
        contentPadding = PaddingValues(20.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Text("Mi perfil", fontSize = 28.sp, fontWeight = FontWeight.Bold, color = Ink)
            Text("Tu recorrido de aprendizaje en Cześć Amigo.", color = Ink.copy(alpha = .7f))
        }
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(24.dp),
                colors = CardDefaults.cardColors(containerColor = Olive)
            ) {
                Row(
                    Modifier.fillMaxWidth().padding(20.dp),
                    verticalAlignment = Alignment.CenterVertically
                ) {
                    Icon(Icons.Default.Person, contentDescription = null, tint = Color.White, modifier = Modifier.size(48.dp))
                    Spacer(Modifier.width(14.dp))
                    Column {
                        Text("Explorador de Polonia", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 20.sp)
                        Text("Aprendizaje de polaco · A0–B2", color = Color.White.copy(alpha = .82f))
                    }
                }
            }
        }
        item {
            Column(verticalArrangement = Arrangement.spacedBy(10.dp)) {
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    ProfileStat("XP acumulados", xp.toString(), Modifier.weight(1f))
                    ProfileStat("Lecciones", completed.toString(), Modifier.weight(1f))
                }
                Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                    ProfileStat("Misiones", missions.toString(), Modifier.weight(1f))
                    ProfileStat("Actividades", activities.toString(), Modifier.weight(1f))
                    ProfileStat("Sellos", stamps.toString(), Modifier.weight(1f))
                }
            }
        }
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                shape = RoundedCornerShape(20.dp),
                colors = CardDefaults.cardColors(containerColor = Color.White)
            ) {
                Column(Modifier.padding(18.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text("Tu cuenta Cześć Amigo", color = Ink, fontWeight = FontWeight.Bold, fontSize = 19.sp)
                    if (busy) {
                        CircularProgressIndicator(color = Olive, modifier = Modifier.size(24.dp))
                        Text(accountMessage, color = Ink.copy(alpha = .72f))
                    } else if (session != null) {
                        Text("Sesión iniciada", color = Olive, fontWeight = FontWeight.Bold)
                        Text(session!!.email, color = Ink.copy(alpha = .75f))
                        Text("Tu progreso se guarda en este dispositivo y se sincroniza con tu cuenta.", color = Ink.copy(alpha = .75f))
                        if (isSignUp) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Checkbox(checked = acceptedTerms, onCheckedChange = { acceptedTerms = it }, colors = CheckboxDefaults.colors(checkedColor = Olive))
                                Column {
                                    Text("Acepto los términos de uso y la política de privacidad.", color = Ink, fontSize = 12.sp)
                                    Row {
                                        TextButton(onClick = { uriHandler.openUri("https://heverhumo-cpu.github.io/terminos.html") }) { Text("Términos", color = Olive, fontSize = 12.sp) }
                                        TextButton(onClick = { uriHandler.openUri("https://heverhumo-cpu.github.io/privacidad.html") }) { Text("Privacidad", color = Olive, fontSize = 12.sp) }
                                    }
                                }
                            }
                        }
                        Button(onClick = {
                            scope.launch {
                                busy = true
                                try { accountMessage = accountRepository.sync(session!!); accountError = false }
                                catch (error: Exception) { accountMessage = error.message ?: "No se pudo sincronizar."; accountError = true }
                                finally { busy = false }
                            }
                        }, modifier = Modifier.fillMaxWidth(), colors = ButtonDefaults.buttonColors(containerColor = Olive)) {
                            Text("Sincronizar ahora", color = Color.White)
                        }
                        OutlinedButton(onClick = {
                            scope.launch {
                                accountRepository.signOut()
                                session = null
                                password = ""
                                accountMessage = "Has cerrado sesión. Tu progreso local permanece en este teléfono."
                            }
                        }, modifier = Modifier.fillMaxWidth()) { Text("Cerrar sesión", color = Olive) }
                    } else {
                        Text("Usa la misma cuenta en la web y en Android para conservar tu progreso.", color = Ink.copy(alpha = .75f))
                        Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                            TextButton(onClick = { isSignUp = false }) { Text("Iniciar sesión", color = if (!isSignUp) Olive else Ink.copy(alpha = .55f)) }
                            TextButton(onClick = { isSignUp = true }) { Text("Crear cuenta", color = if (isSignUp) Olive else Ink.copy(alpha = .55f)) }
                        }
                        if (isSignUp) OutlinedTextField(value = nickname, onValueChange = { nickname = it }, label = { Text("Nombre o apodo") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                        OutlinedTextField(value = email, onValueChange = { email = it }, label = { Text("Correo electrónico") }, singleLine = true, modifier = Modifier.fillMaxWidth())
                        OutlinedTextField(value = password, onValueChange = { password = it }, label = { Text("Contraseña · mínimo 8 caracteres") }, singleLine = true, visualTransformation = PasswordVisualTransformation(), modifier = Modifier.fillMaxWidth())
                        Button(onClick = {
                            scope.launch {
                                busy = true
                                accountError = false
                                try {
                                    val result = if (isSignUp) accountRepository.signUp(email, password, nickname) else accountRepository.signIn(email, password)
                                    if (result == null) accountMessage = "Cuenta creada. Revisa tu correo para confirmar el registro y después inicia sesión."
                                    else {
                                        session = result
                                        accountMessage = accountRepository.sync(result)
                                        password = ""
                                    }
                                } catch (error: Exception) {
                                    accountMessage = error.message ?: "No se pudo completar la operación."
                                    accountError = true
                                } finally { busy = false }
                            }
                        }, enabled = !busy && email.contains("@") && password.length >= 8 && (!isSignUp || (nickname.isNotBlank() && acceptedTerms)), modifier = Modifier.fillMaxWidth(), colors = ButtonDefaults.buttonColors(containerColor = Orange)) {
                            Text(if (isSignUp) "Crear mi cuenta" else "Iniciar sesión", color = Color.White)
                        }
                        if (!isSignUp) TextButton(onClick = {
                            scope.launch {
                                busy = true
                                try {
                                    accountRepository.sendPasswordReset(email)
                                    accountMessage = "Si el correo está registrado, recibirás un enlace para restablecer la contraseña."
                                    accountError = false
                                } catch (error: Exception) {
                                    accountMessage = error.message ?: "No se pudo enviar el enlace."
                                    accountError = true
                                } finally { busy = false }
                            }
                        }, enabled = !busy && email.contains("@")) { Text("He olvidado mi contraseña", color = Olive) }
                    }
                    if (accountMessage.isNotBlank() && !busy) Text(accountMessage, color = if (accountError) Color(0xFFB34B35) else Olive, fontSize = 13.sp)
                    Text("Tu progreso también permanece disponible sin conexión en este dispositivo.", color = Ink.copy(alpha = .65f), fontSize = 12.sp)
                }
            }
        }
    }
}

@Composable
private fun ProfileStat(label: String, value: String, modifier: Modifier = Modifier) {
    Card(
        modifier = modifier,
        shape = RoundedCornerShape(20.dp),
        colors = CardDefaults.cardColors(containerColor = Color.White)
    ) {
        Column(Modifier.fillMaxWidth().padding(16.dp), verticalArrangement = Arrangement.spacedBy(5.dp)) {
            Text(value, fontSize = 25.sp, fontWeight = FontWeight.Bold, color = Olive)
            Text(label, color = Ink.copy(alpha = .7f), fontSize = 12.sp)
        }
    }
}

@Composable
private fun HomeScreen(modifier: Modifier = Modifier, xp: Int, onNavigate: (String) -> Unit) {
    LazyColumn(modifier.fillMaxSize(), contentPadding = PaddingValues(start = 18.dp, end = 18.dp, top = 14.dp, bottom = 40.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        item {
            Image(
                painter = painterResource(id = R.drawable.alex_full_body),
                contentDescription = "Álex, mascota de Cześć Amigo",
                modifier = Modifier.fillMaxWidth().height(112.dp),
                contentScale = ContentScale.Fit
            )
            Text("CZEŚĆ AMIGO", color = Olive, fontWeight = FontWeight.Black, letterSpacing = 2.sp)
            Text("¡Hola! ¿Listo para aprender polaco?", fontSize = 27.sp, lineHeight = 32.sp, fontWeight = FontWeight.Bold, color = Ink)
            Text("Tu aventura en Polonia empieza aquí.", color = Ink.copy(alpha = .7f))
        }
        item {
            Card(colors = CardDefaults.cardColors(containerColor = Olive), shape = RoundedCornerShape(24.dp)) {
                Column(Modifier.padding(20.dp), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                    Text("TU PROGRESO", color = Color.White.copy(alpha = .8f), fontWeight = FontWeight.Bold)
                    Text("Tu recorrido de aprendizaje", color = Color.White, fontSize = 22.sp, fontWeight = FontWeight.Bold)
                    Text("Progreso hacia los próximos 100 XP", color = Color.White.copy(alpha = .82f), fontSize = 12.sp)
                    LinearProgressIndicator(progress = { (xp % 100) / 100f }, color = Orange, trackColor = Color.White.copy(alpha = .25f), modifier = Modifier.fillMaxWidth())
                    Text("$xp XP acumulados", color = Color.White)
                }
            }
        }
        item { FeatureCard("Continúa aprendiendo", "Empieza con saludos y expresiones esenciales.", "Abrir curso", Orange) { onNavigate("Cursos") } }
        item { FeatureCard("Tu próxima misión", "Un café en Polonia · A0", "Ver misiones", Cyan) { onNavigate("Misiones") } }
        item { FeatureCard("Descubre Polonia", "Lugares, tradiciones y cultura.", "Abrir pasaporte", Olive) { onNavigate("Pasaporte") } }
        item {
            Card(
                modifier = Modifier.fillMaxWidth(),
                colors = CardDefaults.cardColors(containerColor = Color.White),
                shape = RoundedCornerShape(24.dp),
                elevation = CardDefaults.cardElevation(defaultElevation = 2.dp)
            ) {
                Row(Modifier.fillMaxWidth().padding(14.dp), verticalAlignment = Alignment.CenterVertically) {
                    Image(
                        painter = painterResource(id = R.drawable.alex_full_body),
                        contentDescription = "Álex, tu compañero de aprendizaje",
                        modifier = Modifier.size(104.dp),
                        contentScale = ContentScale.Fit
                    )
                    Spacer(Modifier.width(10.dp))
                    Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(5.dp)) {
                        Text("Álex te acompaña", fontWeight = FontWeight.Bold, fontSize = 18.sp, color = Ink)
                        Text("Practica un poco cada día. ¡Das un paso más hacia tu polaco!", color = Ink.copy(alpha = .7f), fontSize = 13.sp)
                    }
                }
            }
        }
    }
}

@Composable
private fun CoursesScreen(modifier: Modifier = Modifier, openLesson: () -> Unit) {
    LazyColumn(modifier.fillMaxSize(), contentPadding = PaddingValues(20.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        item { Text("Cursos", fontSize = 28.sp, fontWeight = FontWeight.Bold, color = Ink) }
        item { Text("Tu camino desde A0 hasta B2.", color = Ink.copy(alpha = .7f)) }
        item { CourseCard("A0 · Primeros pasos", "Saludos, presentaciones y expresiones básicas.", true, openLesson) }
        item { CourseCard("A1 · Comunicación básica", "Conversaciones cotidianas.", false) {} }
        item { CourseCard("A2 · Vida cotidiana", "Situaciones habituales en Polonia.", false) {} }
        item { CourseCard("B1 · Independencia", "Expresarte con más soltura.", false) {} }
        item { CourseCard("B2 · Fluidez", "Comunicación avanzada.", false) {} }
    }
}

@Composable
private fun CourseCard(title: String, description: String, available: Boolean, onClick: () -> Unit) {
    Card(shape = RoundedCornerShape(18.dp), colors = CardDefaults.cardColors(containerColor = Color.White), modifier = Modifier.fillMaxWidth().clickable(enabled = available, onClick = onClick)) {
        Row(Modifier.padding(18.dp), verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(5.dp)) {
                Text(title, fontWeight = FontWeight.Bold, color = Ink, fontSize = 17.sp)
                Text(description, color = Ink.copy(alpha = .7f), fontSize = 13.sp)
                Text(if (available) "COMENZAR" else "PRÓXIMAMENTE", color = Olive, fontSize = 11.sp, fontWeight = FontWeight.Bold)
            }
            Icon(if (available) Icons.Default.PlayArrow else Icons.Default.Lock, contentDescription = null, tint = Olive)
        }
    }
}

@Composable
private fun StarterLessonScreen(modifier: Modifier = Modifier, alreadyCompleted: Boolean, progressStore: ProgressStore, onBack: () -> Unit) {
    val lesson = StarterLessons.a0Greetings
    var index by remember { mutableIntStateOf(0) }
    var selected by remember { mutableIntStateOf(-1) }
    var correctCount by remember { mutableIntStateOf(0) }
    var finished by remember { mutableStateOf(false) }
    val scope = rememberCoroutineScope()
    val exercise = lesson.exercises[index]
    LazyColumn(modifier.fillMaxSize(), contentPadding = PaddingValues(20.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        item { TextButton(onClick = onBack) { Icon(Icons.Default.ArrowBack, null); Spacer(Modifier.width(6.dp)); Text("Volver a cursos") } }
        item { Text("A0 · LECCIÓN 1", color = Olive, fontWeight = FontWeight.Bold, letterSpacing = 1.sp) }
        item { Text(lesson.title, fontSize = 27.sp, fontWeight = FontWeight.Bold, color = Ink) }
        item { LinearProgressIndicator(progress = { (index + if (selected >= 0) 1 else 0).toFloat() / lesson.exercises.size }, modifier = Modifier.fillMaxWidth(), color = Olive) }
        if (!finished) {
            item { Text("Pregunta ${index + 1} de ${lesson.exercises.size}", color = Olive, fontWeight = FontWeight.SemiBold) }
            item { Text(exercise.prompt, fontSize = 21.sp, fontWeight = FontWeight.Bold, color = Ink) }
            item { Text(exercise.instruction, color = Ink.copy(alpha = .7f)) }
            items(exercise.options.size) { optionIndex ->
                val option = exercise.options[optionIndex]
                val isSelected = selected == optionIndex
                Card(
                    modifier = Modifier.fillMaxWidth().clickable(enabled = selected == -1) { selected = optionIndex; if (optionIndex == exercise.correctIndex) correctCount++ },
                    colors = CardDefaults.cardColors(containerColor = if (isSelected) (if (optionIndex == exercise.correctIndex) Color(0xFFE1F2D8) else Color(0xFFFBE4DF)) else Color.White),
                    shape = RoundedCornerShape(16.dp)
                ) {
                    Column(Modifier.padding(16.dp)) {
                        Text(option.polish, fontWeight = FontWeight.Bold, fontSize = 19.sp, color = Ink)
                        Text(option.meaning, color = Ink.copy(alpha = .7f), fontSize = 13.sp)
                    }
                }
            }
            if (selected >= 0) {
                item {
                    Text(if (selected == exercise.correctIndex) "¡Correcto!" else "No exactamente. La respuesta correcta es ${exercise.options[exercise.correctIndex].polish}.", color = if (selected == exercise.correctIndex) Olive else Color(0xFFB34B35), fontWeight = FontWeight.Bold)
                    Text(exercise.explanation, color = Ink.copy(alpha = .8f))
                }
                item {
                    Button(onClick = { if (index < lesson.exercises.lastIndex) { index++; selected = -1 } else finished = true }, modifier = Modifier.fillMaxWidth(), colors = ButtonDefaults.buttonColors(containerColor = Orange)) {
                        Text(if (index < lesson.exercises.lastIndex) "Siguiente" else "Ver resultado", color = Color.White)
                    }
                }
            }
        } else {
            item { Text("¡Lección terminada!", fontSize = 25.sp, fontWeight = FontWeight.Bold, color = Olive) }
            item { Text("Respuestas correctas: $correctCount de ${lesson.exercises.size}.", color = Ink) }
            item {
                Button(onClick = { scope.launch { progressStore.completeLesson(lesson.id, 20) }; onBack() }, enabled = !alreadyCompleted, modifier = Modifier.fillMaxWidth()) {
                    Text(if (alreadyCompleted) "Lección ya completada · XP recibido" else "Guardar progreso · +20 XP")
                }
            }
            item { Text("Puedes repetir la lección. La recompensa solo se concede la primera vez.", color = Ink.copy(alpha = .7f), fontSize = 13.sp) }
        }
    }
}

@Composable
private fun FeatureCard(title: String, description: String, action: String, accent: Color, onClick: () -> Unit) {
    Card(shape = RoundedCornerShape(24.dp), elevation = CardDefaults.cardElevation(defaultElevation = 4.dp), colors = CardDefaults.cardColors(containerColor = Color.White), modifier = Modifier.fillMaxWidth().animateContentSize().clickable(onClick = onClick)) {
        Row(Modifier.fillMaxWidth().padding(18.dp), verticalAlignment = Alignment.CenterVertically) {
            Box(Modifier.size(9.dp, 64.dp).background(accent, RoundedCornerShape(8.dp)))
            Spacer(Modifier.width(14.dp))
            Column(Modifier.weight(1f), verticalArrangement = Arrangement.spacedBy(4.dp)) {
                Text(title, fontWeight = FontWeight.Bold, color = Ink)
                Text(description, color = Ink.copy(alpha = .7f), fontSize = 13.sp)
                if (accent == Orange) {
                    GlossyActionButton(
                        text = action,
                        onClick = onClick,
                        modifier = Modifier.fillMaxWidth(),
                        icon = Icons.Default.ArrowForward
                    )
                } else {
                    Text(action + "  →", color = Olive, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                }
            }
        }
    }
}

@Composable
private fun SectionScreen(title: String, subtitle: String, items: List<String>, modifier: Modifier = Modifier) {
    LazyColumn(modifier.fillMaxSize(), contentPadding = PaddingValues(20.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        item { Text(title, fontSize = 28.sp, fontWeight = FontWeight.Bold, color = Ink) }
        item { Text(subtitle, color = Ink.copy(alpha = .7f)) }
        items(items.size) { index ->
            Card(colors = CardDefaults.cardColors(containerColor = Color.White), shape = RoundedCornerShape(18.dp)) {
                Row(Modifier.fillMaxWidth().padding(18.dp), verticalAlignment = Alignment.CenterVertically) {
                    Text(items[index], Modifier.weight(1f), fontWeight = FontWeight.SemiBold, color = Ink)
                    Icon(Icons.Default.ChevronRight, contentDescription = null, tint = Olive)
                }
            }
        }
    }
}
