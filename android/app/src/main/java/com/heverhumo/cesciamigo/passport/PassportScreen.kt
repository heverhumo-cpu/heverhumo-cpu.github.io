package com.heverhumo.cesciamigo.passport

import android.speech.tts.TextToSpeech
import androidx.compose.animation.animateContentSize
import androidx.compose.foundation.BorderStroke
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.ExpandLess
import androidx.compose.material.icons.filled.ExpandMore
import androidx.compose.material.icons.filled.VolumeUp
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import coil.ImageLoader
import coil.compose.AsyncImage
import coil.decode.SvgDecoder
import com.heverhumo.cesciamigo.R
import com.heverhumo.cesciamigo.progress.ProgressStore
import com.heverhumo.cesciamigo.ui.components.GlossyActionButton
import java.util.Locale
import kotlinx.coroutines.launch

private data class PassportPlace(
    val id: String, val city: String, val region: String, val symbol: String,
    val intro: String, val highlight: String, val phrase: String, val translation: String,
    val pronunciation: String
)

private val places = listOf(
    PassportPlace("warszawa","Warszawa","Mazowieckie","🏛️","La capital polaca combina una ciudad moderna con un casco antiguo reconstruido tras la Segunda Guerra Mundial.","Ciudad histórica · capital","Chciałbym zobaczyć Stare Miasto.","Quisiera conocer el casco antiguo.","JCHÁŁ-bym zo-BÁ-chich STÁ-re MYÁS-to"),
    PassportPlace("gdansk","Gdańsk","Pomorskie · Mar Báltico","⚓","Ciudad portuaria famosa por el ámbar, sus fachadas históricas y el paseo junto al río Motława.","Mar · ámbar · historia","Gdzie jest Długi Targ?","¿Dónde está el Mercado Largo?","GDYE yest DÚ-gui TARK"),
    PassportPlace("krakow","Kraków","Małopolskie","🏰","Antigua capital real. La plaza del mercado, Wawel y Kazimierz son parte esencial de su patrimonio.","Castillo · plaza histórica","Gdzie jest zamek na Wawelu?","¿Dónde está el castillo de Wawel?","GDYE yest ZÁ-mek na VÁ-ve-lu"),
    PassportPlace("wroclaw","Wrocław","Dolnośląskie","🌉","Ciudad de puentes e islas sobre el río Odra, conocida también por sus pequeñas figuras de gnomos.","Puentes · gnomos","Szukam Rynku.","Estoy buscando la plaza del mercado.","SHÚ-kam RÍN-ku"),
    PassportPlace("poznan","Poznań","Wielkopolskie","🐐","Conocida por los cabritos mecánicos del ayuntamiento y el dulce tradicional rogale świętomarcińskie.","Tradición · gastronomía","Czy Stary Rynek jest blisko?","¿Está cerca la plaza antigua?","CHI STÁ-ri RÍ-nek yest BLÍS-ko"),
    PassportPlace("torun","Toruń","Kujawsko-Pomorskie","🍪","Ciudad medieval asociada a Nicolás Copérnico y al famoso pan de jengibre, pierniki.","Copérnico · pan de jengibre","Gdzie mogę kupić pierniki?","¿Dónde puedo comprar pan de jengibre?","GDYE MÓ-gue KÚ-pich pyér-NÍ-ki"),
    PassportPlace("lublin","Lublin","Lubelskie","🏘️","Su casco antiguo conserva calles estrechas, puertas históricas y una importante tradición universitaria.","Casco antiguo · cultura","Poproszę bilet do centrum.","Un billete al centro, por favor.","po-PRÓ-she BÍ-let do TSÉN-trum"),
    PassportPlace("zakopane","Zakopane","Małopolskie · Tatras","🏔️","Localidad de montaña al pie de los Tatras, conocida por sus rutas, madera tallada y cultura góral.","Montaña · naturaleza","Czy ten szlak jest trudny?","¿Es difícil esta ruta?","CHI ten SHLAK yest TRÚD-ni"),
    PassportPlace("lodz","Łódź","Łódzkie","🎬","Ciudad de historia industrial, grandes fábricas reconvertidas en espacios culturales y la calle Piotrkowska.","Diseño · cine · industria","Gdzie jest ulica Piotrkowska?","¿Dónde está la calle Piotrkowska?","GDYE yest u-LÍ-tsa pyotr-KÓV-ska"),
    PassportPlace("szczecin","Szczecin","Zachodniopomorskie","⛵","Ciudad portuaria del noroeste, con arquitectura monumental, parques y una fuerte relación con el agua.","Puerto · parques","Jak dojść do portu?","¿Cómo llego al puerto?","YAK DOYSHCH do PÓR-tu")
)
 
private val cityOverviewPoints = listOf(
    PassportMapPoint("Szczecin",53.4285,14.5528,"Puerto y castillo de los duques de Pomerania."),
    PassportMapPoint("Gdańsk",54.3520,18.6466,"Ciudad histórica del Báltico."),
    PassportMapPoint("Poznań",52.4083,16.9335,"Plaza del Mercado Antiguo."),
    PassportMapPoint("Warszawa",52.2297,21.0122,"Capital de Polonia."),
    PassportMapPoint("Łódź",51.7592,19.4550,"Calle Piotrkowska."),
    PassportMapPoint("Wrocław",51.1079,17.0385,"Plaza del Mercado."),
    PassportMapPoint("Lublin",51.2465,22.5684,"Casco antiguo y castillo."),
    PassportMapPoint("Kraków",50.0647,19.9450,"Plaza del Mercado y Wawel."),
    PassportMapPoint("Toruń",53.0138,18.5984,"Centro medieval."),
    PassportMapPoint("Zakopane",49.2992,19.9496,"Puerta de entrada a los Tatras.")
)

private val cityMapPoints = mapOf(
    "warszawa" to listOf(
        PassportMapPoint("Plaza del Castillo",52.2479,21.0141,"Entrada al casco antiguo."),
        PassportMapPoint("Plaza del Mercado Antiguo",52.2497,21.0122,"Corazón histórico de Varsovia."),
        PassportMapPoint("Palacio de la Cultura",52.2319,21.0067,"Edificio emblemático del centro."),
        PassportMapPoint("Parque Łazienki",52.2151,21.0359,"Jardines y palacio sobre el agua.")
    ),
    "gdansk" to listOf(
        PassportMapPoint("Długi Targ",54.3480,18.6538,"Mercado Largo, en el centro histórico."),
        PassportMapPoint("Fuente de Neptuno",54.3489,18.6536,"Símbolo de Gdańsk."),
        PassportMapPoint("Basílica de Santa María",54.3490,18.6533,"Gran iglesia de ladrillo."),
        PassportMapPoint("Centro Europeo de Solidarność",54.3612,18.6502,"Museo y memoria del movimiento Solidarność."),
        PassportMapPoint("Westerplatte",54.4077,18.6708,"Lugar histórico junto al puerto.")
    ),
    "krakow" to listOf(
        PassportMapPoint("Rynek Główny",50.0617,19.9373,"Gran plaza medieval."),
        PassportMapPoint("Castillo de Wawel",50.0540,19.9353,"Residencia histórica de los reyes."),
        PassportMapPoint("Kazimierz",50.0515,19.9450,"Barrio histórico y cultural."),
        PassportMapPoint("Fábrica de Schindler",50.0478,19.9614,"Museo de la historia de la ciudad.")
    ),
    "wroclaw" to listOf(
        PassportMapPoint("Rynek",51.1094,17.0326,"Plaza principal de Wrocław."),
        PassportMapPoint("Ostrów Tumski",51.1145,17.0467,"Isla de la Catedral."),
        PassportMapPoint("Universidad de Wrocław",51.1140,17.0355,"Edificio histórico junto al Odra."),
        PassportMapPoint("Sala del Centenario",51.1069,17.0775,"Patrimonio arquitectónico.")
    ),
    "poznan" to listOf(
        PassportMapPoint("Stary Rynek",52.4081,16.9340,"Plaza del Mercado Antiguo."),
        PassportMapPoint("Ayuntamiento",52.4083,16.9347,"Famoso por los cabritos mecánicos."),
        PassportMapPoint("Catedral de Poznań",52.4115,16.9480,"En la isla de Ostrów Tumski."),
        PassportMapPoint("Castillo Imperial",52.4067,16.9186,"Antigua residencia imperial.")
    ),
    "torun" to listOf(
        PassportMapPoint("Plaza del Mercado",53.0100,18.6050,"Centro de la ciudad medieval."),
        PassportMapPoint("Casa de Copérnico",53.0105,18.6060,"Museo dedicado al astrónomo."),
        PassportMapPoint("Torre Inclinada",53.0083,18.6057,"Una de las construcciones más conocidas."),
        PassportMapPoint("Museo del Pan de Jengibre",53.0093,18.6072,"Tradición local de pierniki.")
    ),
    "lublin" to listOf(
        PassportMapPoint("Castillo de Lublin",51.2490,22.5731,"Castillo histórico y museo."),
        PassportMapPoint("Puerta de Cracovia",51.2477,22.5653,"Acceso monumental al casco antiguo."),
        PassportMapPoint("Plaza Łokietka",51.2470,22.5684,"Entrada al centro histórico."),
        PassportMapPoint("Museo de Majdanek",51.2189,22.6066,"Lugar de memoria histórica.")
    ),
    "zakopane" to listOf(
        PassportMapPoint("Krupówki",49.2937,19.9517,"Calle peatonal principal."),
        PassportMapPoint("Museo de los Tatras",49.2936,19.9530,"Cultura e historia de la montaña."),
        PassportMapPoint("Funicular de Gubałówka",49.2992,19.9496,"Acceso a un mirador sobre Zakopane."),
        PassportMapPoint("Wielka Krokiew",49.2774,19.9627,"Salto de esquí.")
    ),
    "lodz" to listOf(
        PassportMapPoint("Calle Piotrkowska",51.7592,19.4560,"Eje peatonal y comercial."),
        PassportMapPoint("Manufaktura",51.7798,19.4486,"Antiguo complejo industrial reconvertido."),
        PassportMapPoint("EC1",51.7680,19.4660,"Centro de ciencia y cultura."),
        PassportMapPoint("Księży Młyn",51.7535,19.4805,"Conjunto histórico industrial.")
    ),
    "szczecin" to listOf(
        PassportMapPoint("Castillo de los Duques de Pomerania",53.4240,14.5550,"Castillo renacentista."),
        PassportMapPoint("Wały Chrobrego",53.4286,14.5610,"Terrazas panorámicas junto al río."),
        PassportMapPoint("Filarmónica",53.4264,14.5530,"Edificio contemporáneo premiado."),
        PassportMapPoint("Parque Kasprowicza",53.4440,14.5300,"Gran espacio verde urbano.")
    )
)

private data class CultureTopic(val title:String,val category:String,val icon:String,val body:String,val example:String)
private val culture = listOf(
    CultureTopic("Pierogi","Gastronomía","🥟","Empanadillas de masa rellenas. Pueden llevar patata y queso (ruskie), carne, col y setas o fruta.","Poproszę pierogi ruskie. · Unos pierogi ruskie, por favor."),
    CultureTopic("Żurek","Gastronomía","🍲","Sopa tradicional de sabor ligeramente ácido, preparada con masa fermentada de centeno y servida a menudo con huevo y salchicha.","Poproszę żurek. · Un żurek, por favor."),
    CultureTopic("Bigos","Gastronomía","🥬","Plato cocinado lentamente con col, chucrut y diferentes ingredientes. Es conocido como uno de los platos tradicionales polacos.","Czy jest bigos? · ¿Hay bigos?"),
    CultureTopic("Wigilia","Tradiciones","🕯️","La cena de Nochebuena es una celebración familiar importante. En muchas casas se comparte una cena tradicional y se deja un sitio simbólico en la mesa.","Wesołych Świąt! · ¡Felices fiestas!"),
    CultureTopic("Dzień Niepodległości","Historia","🇵🇱","El 11 de noviembre se celebra el Día de la Independencia de Polonia, con actos oficiales y actividades en distintas ciudades.","11 listopada · 11 de noviembre"),
    CultureTopic("Wawel","Patrimonio","🏰","El castillo y la colina de Wawel, en Cracovia, están ligados a la historia de la monarquía polaca.","To jest zamek. · Esto es un castillo."),
    CultureTopic("Tatry","Naturaleza","🏔️","Los montes Tatras forman parte de los Cárpatos y ofrecen rutas de montaña. Conviene comprobar el estado de los senderos antes de salir.","Lubię góry. · Me gustan las montañas."),
    CultureTopic("Muzyka ludowa","Música","🎻","La música y los bailes regionales conservan tradiciones locales. El estilo góral de la región de Podhale es uno de los más reconocibles.","Lubię tę muzykę. · Me gusta esta música.")
)

private fun cityPhoto(id: String): Int = when (id) {
    "warszawa" -> R.drawable.passport_warszawa
    "gdansk" -> R.drawable.passport_gdansk
    "krakow" -> R.drawable.passport_krakow
    "wroclaw" -> R.drawable.passport_wroclaw
    "poznan" -> R.drawable.passport_poznan
    "torun" -> R.drawable.passport_torun
    "lublin" -> R.drawable.passport_lublin
    "zakopane" -> R.drawable.passport_zakopane
    "lodz" -> R.drawable.passport_lodz
    "szczecin" -> R.drawable.passport_szczecin
    else -> R.drawable.poland_warsaw
}

private val olive = Color(0xFF687B35)
private val ink = Color(0xFF243126)
private val canvas = Color(0xFFF3F5E9)

@Composable
fun PassportScreen(modifier: Modifier = Modifier) {
    val context = LocalContext.current
    val store = remember { ProgressStore(context) }
    val progress by store.progress.collectAsState(initial = com.heverhumo.cesciamigo.progress.LearningProgress(0, emptySet()))
    val scope = rememberCoroutineScope()
    var expanded by remember { mutableStateOf<String?>(null) }
    var selectedTab by remember { mutableStateOf("Ciudades") }
    var selectedRegion by remember { mutableStateOf("pomorskie") }
    val regionData = remember {
        org.json.JSONObject(context.assets.open("poland-regions.json").bufferedReader(Charsets.UTF_8).use { it.readText() })
    }
    val svgImageLoader = remember {
        ImageLoader.Builder(context).components { add(SvgDecoder.Factory()) }.build()
    }
    var speech by remember { mutableStateOf<TextToSpeech?>(null) }
    DisposableEffect(context) {
        var engine: TextToSpeech? = null
        engine = TextToSpeech(context) { status -> if (status == TextToSpeech.SUCCESS) engine?.language = Locale("pl","PL") }
        speech = engine
        onDispose { speech?.stop(); speech?.shutdown(); speech = null }
    }

    LazyColumn(modifier.fillMaxSize(), contentPadding = PaddingValues(start=18.dp,end=18.dp,top=18.dp,bottom=32.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        item {
            Text("Pasaporte de Polonia", fontSize=28.sp, fontWeight=FontWeight.Bold, color=ink)
            Text("Explora el país, descubre sus costumbres y aprende polaco en cada parada.", color=ink.copy(alpha=.72f), lineHeight=22.sp)
        }
        item {
            Card(colors=CardDefaults.cardColors(containerColor=olive),shape=RoundedCornerShape(24.dp)) {
                Column(Modifier.fillMaxWidth().padding(20.dp),verticalArrangement=Arrangement.spacedBy(9.dp)) {
                    Text("TU PASAPORTE",color=Color.White.copy(alpha=.8f),fontWeight=FontWeight.Bold,letterSpacing=1.5.sp)
                    Row(verticalAlignment=Alignment.Bottom) {
                        Text("${progress.passportStamps.size}",fontSize=34.sp,fontWeight=FontWeight.Black,color=Color.White)
                        Text(" / ${places.size} ciudades exploradas",color=Color.White.copy(alpha=.9f),modifier=Modifier.padding(start=8.dp,bottom=5.dp))
                    }
                    LinearProgressIndicator(progress={ (progress.passportStamps.size.toFloat()/places.size).coerceIn(0f,1f) },modifier=Modifier.fillMaxWidth().height(8.dp),color=Color(0xFFFFA23D),trackColor=Color.White.copy(alpha=.25f))
                    Text("Cada sello se consigue al descubrir una ciudad. +10 XP por ciudad.",color=Color.White.copy(alpha=.9f),fontSize=13.sp)
                }
            }
        }
        item {
            Row(horizontalArrangement=Arrangement.spacedBy(8.dp)) {
                listOf("Ciudades","Regiones","Cultura","Símbolos").forEach { tab ->
                    FilterChip(selected=selectedTab==tab,onClick={selectedTab=tab;expanded=null},label={Text(tab,fontWeight=FontWeight.SemiBold)},colors=FilterChipDefaults.filterChipColors(selectedContainerColor=Color(0xFFE5EDCF),selectedLabelColor=olive,containerColor=Color.White,labelColor=ink))
                }
            }
        }
        if (selectedTab=="Ciudades") {
            item {
                Text("Explora el mapa de Polonia",fontSize=20.sp,fontWeight=FontWeight.Bold,color=ink)
                Text("Toca los marcadores para localizar las diez ciudades del pasaporte. Puedes ampliar y mover el mapa.",color=ink.copy(alpha=.7f),fontSize=13.sp,lineHeight=19.sp)
                Card(shape=RoundedCornerShape(22.dp),colors=CardDefaults.cardColors(containerColor=Color.White),border=BorderStroke(1.dp,olive.copy(alpha=.12f))) {
                    Column(Modifier.fillMaxWidth().padding(8.dp),verticalArrangement=Arrangement.spacedBy(6.dp)) {
                        PassportMapView(points=cityOverviewPoints,height=245.dp)
                        Text("Mapa y datos cartográficos: © OpenStreetMap contributors.",fontSize=10.sp,color=ink.copy(alpha=.55f),modifier=Modifier.padding(horizontal=6.dp))
                    }
                }
            }
            item {
                Text("Rutas para descubrir",fontSize=20.sp,fontWeight=FontWeight.Bold,color=ink)
                Text("Diez destinos de norte a sur. Abre cada ficha para conocer su historia y practicar una expresión.",color=ink.copy(alpha=.7f),fontSize=13.sp)
            }
            places.forEach { place ->
                item(key=place.id) {
                    val stamped=place.id in progress.passportStamps
                    val open=expanded==place.id
                    Card(modifier=Modifier.fillMaxWidth().animateContentSize(),shape=RoundedCornerShape(22.dp),border=BorderStroke(1.dp,olive.copy(alpha=if(open).32f else .10f)),elevation=CardDefaults.cardElevation(defaultElevation=if(open)5.dp else 1.dp),colors=CardDefaults.cardColors(containerColor=Color.White)) {
                        Column(Modifier.padding(12.dp),verticalArrangement=Arrangement.spacedBy(10.dp)) {
                            Image(
                                painter=painterResource(id=cityPhoto(place.id)),
                                contentDescription="Fotografía de ${place.city}, Polonia",
                                modifier=Modifier.fillMaxWidth().height(156.dp),
                                contentScale=ContentScale.Crop
                            )
                            Row(verticalAlignment=Alignment.CenterVertically) {
                                Box(Modifier.size(58.dp).background(Color(0xFFEAF0DC),RoundedCornerShape(17.dp)),contentAlignment=Alignment.Center){Text(place.symbol,fontSize=29.sp)}
                                Spacer(Modifier.width(13.dp))
                                Column(Modifier.weight(1f),verticalArrangement=Arrangement.spacedBy(3.dp)) {
                                    Text(place.city,fontSize=20.sp,fontWeight=FontWeight.Bold,color=ink)
                                    Text(place.region,fontSize=12.sp,color=olive,fontWeight=FontWeight.SemiBold)
                                    Text(place.highlight,fontSize=11.sp,color=ink.copy(alpha=.58f))
                                }
                                Column(horizontalAlignment=Alignment.End) {
                                    Text(if(stamped)"✦ SELLO" else "○ PENDIENTE",fontSize=10.sp,fontWeight=FontWeight.Bold,color=olive)
                                    OutlinedButton(
                                        onClick={expanded=if(open)null else place.id},
                                        contentPadding=PaddingValues(horizontal=10.dp,vertical=5.dp),
                                        shape=RoundedCornerShape(12.dp)
                                    ) {
                                        Text(if(open)"Cerrar" else "Ver detalles",fontSize=11.sp,fontWeight=FontWeight.Bold)
                                        Icon(if(open)Icons.Default.ExpandLess else Icons.Default.ExpandMore,contentDescription=null,modifier=Modifier.size(17.dp))
                                    }
                                }
                            }
                            if(open) {
                                HorizontalDivider(color=olive.copy(alpha=.15f))
                                Text(place.intro,color=ink.copy(alpha=.84f),lineHeight=22.sp)
                                Text("MAPA DE ${place.city.uppercase()}",fontSize=11.sp,color=olive,fontWeight=FontWeight.Bold,letterSpacing=1.sp)
                                Card(shape=RoundedCornerShape(18.dp),colors=CardDefaults.cardColors(containerColor=Color(0xFFF7F9F2))) {
                                    Column(Modifier.fillMaxWidth().padding(7.dp),verticalArrangement=Arrangement.spacedBy(6.dp)) {
                                        PassportMapView(points=cityMapPoints[place.id] ?: emptyList(),height=220.dp)
                                        Text("Puntos de interés seleccionables · © OpenStreetMap contributors.",fontSize=10.sp,color=ink.copy(alpha=.55f),modifier=Modifier.padding(horizontal=5.dp))
                                    }
                                }
                                Text("PUNTOS PARA VISITAR",fontSize=11.sp,color=olive,fontWeight=FontWeight.Bold,letterSpacing=1.sp)
                                cityMapPoints[place.id].orEmpty().forEachIndexed { index, point ->
                                    Row(verticalAlignment=Alignment.CenterVertically,horizontalArrangement=Arrangement.spacedBy(8.dp)) {
                                        Box(Modifier.size(25.dp).background(Color(0xFFFFE7D1),RoundedCornerShape(50)),contentAlignment=Alignment.Center) {
                                            Text((index+1).toString(),fontSize=11.sp,fontWeight=FontWeight.Bold,color=Color(0xFFB85B18))
                                        }
                                        Column(Modifier.weight(1f)) {
                                            Text(point.name,fontSize=13.sp,fontWeight=FontWeight.SemiBold,color=ink)
                                            Text(point.description,fontSize=11.sp,color=ink.copy(alpha=.65f))
                                        }
                                    }
                                }
                                Text("UNA FRASE PARA TU VIAJE",fontSize=11.sp,color=olive,fontWeight=FontWeight.Bold,letterSpacing=1.sp)
                                Text(place.phrase,fontSize=19.sp,color=ink,fontWeight=FontWeight.Bold)
                                Text(place.translation,color=ink.copy(alpha=.78f))
                                Text("Pronunciación: ${place.pronunciation}",fontSize=12.sp,color=olive)
                                Row(verticalAlignment=Alignment.CenterVertically,horizontalArrangement=Arrangement.spacedBy(8.dp)) {
                                    OutlinedButton(onClick={speech?.speak(place.phrase,TextToSpeech.QUEUE_FLUSH,null,place.id)},shape=RoundedCornerShape(14.dp)) {
                                        Icon(Icons.Default.VolumeUp,contentDescription=null)
                                        Spacer(Modifier.width(6.dp))
                                        Text("Escuchar")
                                    }
                                    GlossyActionButton(text=if(stamped)"Sello conseguido" else "Conseguir sello · +10 XP",onClick={scope.launch { store.collectPassportStamp(place.id) }},modifier=Modifier.weight(1f),enabled=!stamped)
                                }
                            } else {
                                Text("Toca para explorar esta ciudad",fontSize=12.sp,color=olive,fontWeight=FontWeight.SemiBold)
                            }
                        }
                    }
                }
            }
        } else if (selectedTab=="Regiones") {
            item {
                Text("Los 16 voivodatos",fontSize=21.sp,fontWeight=FontWeight.Bold,color=ink)
                Text("Explora el mapa administrativo de Polonia y selecciona una región en la lista para conocer su capital, sus lugares y sus particularidades.",color=ink.copy(alpha=.72f),fontSize=13.sp,lineHeight=20.sp)
                Card(shape=RoundedCornerShape(22.dp),colors=CardDefaults.cardColors(containerColor=Color.White)) {
                    Column(Modifier.fillMaxWidth().padding(12.dp),verticalArrangement=Arrangement.spacedBy(8.dp)) {
                        Text("MAPA ADMINISTRATIVO · 16 REGIONES",fontSize=11.sp,fontWeight=FontWeight.Bold,color=olive,letterSpacing=1.sp)
                        PassportRegionMapView(
                            selectedRegion=selectedRegion,
                            onSelect={ selectedRegion=it },
                            height=280.dp,
                            modifier=Modifier.fillMaxWidth()
                        )
                        Text("Límites administrativos: Geoportal de Polonia · agosto de 2025.",fontSize=10.sp,color=ink.copy(alpha=.58f))
                    }
                }
            }
            item {
                val region = regionData.optJSONArray(selectedRegion)
                if (region != null) {
                    Card(shape=RoundedCornerShape(22.dp),colors=CardDefaults.cardColors(containerColor=Color(0xFFE7EED9))) {
                        Column(Modifier.fillMaxWidth().padding(17.dp),verticalArrangement=Arrangement.spacedBy(7.dp)) {
                            Text("REGIÓN SELECCIONADA",fontSize=10.sp,fontWeight=FontWeight.Bold,color=olive,letterSpacing=1.sp)
                            Text(region.optString(0),fontSize=22.sp,fontWeight=FontWeight.Bold,color=ink)
                            Text(region.optString(1),fontSize=13.sp,color=olive,fontWeight=FontWeight.SemiBold)
                            Text("Capital: " + region.optString(2),fontWeight=FontWeight.SemiBold,color=ink)
                            Text(region.optString(4),color=ink.copy(alpha=.82f),lineHeight=21.sp)
                            Text("Lugares destacados",fontWeight=FontWeight.Bold,color=ink)
                            Text(region.optString(3),color=ink.copy(alpha=.78f))
                            Text("¿Sabías que…?",fontWeight=FontWeight.Bold,color=olive)
                            Text(region.optString(5),color=ink.copy(alpha=.82f))
                        }
                    }
                }
            }
            item {
                Text("Selecciona un voivodato",fontSize=19.sp,fontWeight=FontWeight.Bold,color=ink)
                Text("La selección actual se muestra arriba.",fontSize=12.sp,color=ink.copy(alpha=.68f))
            }
            val regionOrder = listOf("dolnoslaskie","kujawskopomorskie","lubelskie","lubuskie","lodzkie","malopolskie","mazowieckie","opolskie","podkarpackie","podlaskie","pomorskie","slaskie","swietokrzyskie","warminskomazurskie","wielkopolskie","zachodniopomorskie")
            regionOrder.chunked(2).forEach { pair ->
                item {
                    Row(horizontalArrangement=Arrangement.spacedBy(8.dp)) {
                        pair.forEach { id ->
                            val region = regionData.optJSONArray(id)
                            if (region != null) {
                                val active = selectedRegion == id
                                Card(
                                    modifier=Modifier.weight(1f).clickable { selectedRegion=id },
                                    shape=RoundedCornerShape(15.dp),
                                    colors=CardDefaults.cardColors(containerColor=if(active) olive else Color.White),
                                    border=BorderStroke(1.dp,olive.copy(alpha=if(active)0f else .16f))
                                ) {
                                    Column(Modifier.fillMaxWidth().padding(11.dp),verticalArrangement=Arrangement.spacedBy(3.dp)) {
                                        Text(region.optString(0),fontWeight=FontWeight.Bold,fontSize=12.sp,color=if(active)Color.White else ink)
                                        Text(region.optString(1),fontSize=10.sp,color=if(active)Color.White.copy(alpha=.84f) else olive)
                                        Text(region.optString(2),fontSize=10.sp,color=if(active)Color.White.copy(alpha=.78f) else ink.copy(alpha=.65f))
                                    }
                                }
                            }
                        }
                    }
                }
            }
        } else if (selectedTab=="Símbolos") {
            item {
                Text("Símbolos nacionales de Polonia",fontSize=21.sp,fontWeight=FontWeight.Bold,color=ink)
                Text("Conoce los emblemas que representan la identidad y la soberanía del país.",color=ink.copy(alpha=.72f),fontSize=13.sp,lineHeight=20.sp)
            }
            item {
                Card(shape=RoundedCornerShape(22.dp),colors=CardDefaults.cardColors(containerColor=Color.White),border=BorderStroke(1.dp,olive.copy(alpha=.12f))) {
                    Column(Modifier.fillMaxWidth().padding(16.dp),verticalArrangement=Arrangement.spacedBy(10.dp)) {
                        Text("EL ESCUDO · ORZEŁ BIAŁY",fontSize=11.sp,fontWeight=FontWeight.Bold,color=olive,letterSpacing=1.sp)
                        Image(painter=painterResource(R.drawable.polish_eagle),contentDescription="Escudo oficial de Polonia con el águila blanca coronada",modifier=Modifier.fillMaxWidth().height(220.dp),contentScale=ContentScale.Fit)
                        Text("El águila blanca coronada sobre un escudo rojo es el emblema oficial de la República de Polonia. Su diseño heráldico está definido por la legislación polaca.",color=ink.copy(alpha=.84f),lineHeight=22.sp)
                        Text("Esta es una imagen del escudo nacional, no la mascota Álex de Cześć Amigo.",fontSize=12.sp,color=olive,fontWeight=FontWeight.SemiBold)
                        Text("Imagen: Wikimedia Commons · Poland.gov.pl_edit.png",fontSize=10.sp,color=ink.copy(alpha=.58f))
                    }
                }
            }
            item {
                Card(shape=RoundedCornerShape(22.dp),colors=CardDefaults.cardColors(containerColor=Color.White)) {
                    Column(Modifier.fillMaxWidth().padding(16.dp),verticalArrangement=Arrangement.spacedBy(8.dp)) {
                        Box(Modifier.fillMaxWidth().height(92.dp).background(Color(0xFFFFFFFF),RoundedCornerShape(12.dp)),contentAlignment=Alignment.Center) {
                            Text("BIAŁY",fontSize=17.sp,fontWeight=FontWeight.Black,color=olive)
                        }
                        Box(Modifier.fillMaxWidth().height(92.dp).background(Color(0xFFDC143C),RoundedCornerShape(12.dp)),contentAlignment=Alignment.Center) {
                            Text("CZERWONY",fontSize=17.sp,fontWeight=FontWeight.Black,color=Color.White)
                        }
                        Text("La bandera tiene dos franjas horizontales iguales: blanca arriba y roja abajo.",color=ink.copy(alpha=.82f),lineHeight=21.sp)
                    }
                }
            }
            item {
                Card(shape=RoundedCornerShape(22.dp),colors=CardDefaults.cardColors(containerColor=Color(0xFFE7EED9))) {
                    Column(Modifier.fillMaxWidth().padding(16.dp),verticalArrangement=Arrangement.spacedBy(7.dp)) {
                        Text("EL HIMNO NACIONAL",fontSize=11.sp,fontWeight=FontWeight.Bold,color=olive,letterSpacing=1.sp)
                        Text("Mazurek Dąbrowskiego",fontSize=20.sp,fontWeight=FontWeight.Bold,color=ink)
                        Text("La canción fue escrita por Józef Wybicki en 1797 y se convirtió en el himno nacional de Polonia. Su historia está ligada a la esperanza de recuperar la independencia.",color=ink.copy(alpha=.84f),lineHeight=22.sp)
                        Text("Los tres símbolos nacionales están reconocidos en el artículo 28 de la Constitución polaca.",fontSize=12.sp,color=olive,fontWeight=FontWeight.SemiBold)
                    }
                }
            }
        } else {
            item {
                Text("Cultura y vida cotidiana",fontSize=20.sp,fontWeight=FontWeight.Bold,color=ink)
                Text("Comida, celebraciones, historia, naturaleza y música para entender mejor Polonia.",color=ink.copy(alpha=.7f),fontSize=13.sp)
            }
            culture.forEach { topic ->
                item(key=topic.title) {
                    val open=expanded==topic.title
                    Card(modifier=Modifier.fillMaxWidth().animateContentSize().clickable{expanded=if(open)null else topic.title},shape=RoundedCornerShape(20.dp),colors=CardDefaults.cardColors(containerColor=Color.White),border=BorderStroke(1.dp,olive.copy(alpha=.10f))) {
                        Column(Modifier.padding(16.dp),verticalArrangement=Arrangement.spacedBy(8.dp)) {
                            Row(verticalAlignment=Alignment.CenterVertically) {
                                Text(topic.icon,fontSize=27.sp)
                                Spacer(Modifier.width(12.dp))
                                Column(Modifier.weight(1f)) {
                                    Text(topic.title,fontSize=17.sp,fontWeight=FontWeight.Bold,color=ink)
                                    Text(topic.category.uppercase(),fontSize=10.sp,color=olive,fontWeight=FontWeight.Bold,letterSpacing=1.sp)
                                }
                                Icon(if(open)Icons.Default.ExpandLess else Icons.Default.ExpandMore,contentDescription=null,tint=olive)
                            }
                            if(open) {
                                Text(topic.body,color=ink.copy(alpha=.82f),lineHeight=22.sp)
                                Text(topic.example,color=olive,fontWeight=FontWeight.SemiBold)
                            } else Text("Toca para conocer más",fontSize=12.sp,color=olive)
                        }
                    }
                }
            }
        }
        item {
            Card(colors=CardDefaults.cardColors(containerColor=Color(0xFFE7EED9)),shape=RoundedCornerShape(18.dp)) {
                Column(Modifier.padding(16.dp),verticalArrangement=Arrangement.spacedBy(5.dp)) {
                    Text("Tu próxima aventura",fontWeight=FontWeight.Bold,color=ink)
                    Text("Explora una ciudad, escucha su frase y consigue un nuevo sello. Tu avance se guarda en este dispositivo.",fontSize=13.sp,color=ink.copy(alpha=.75f))
                }
            }
        }
    }
}
