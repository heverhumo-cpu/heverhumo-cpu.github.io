package com.heverhumo.cesciamigo

import android.content.Intent
import android.app.AlertDialog
import android.app.DownloadManager
import android.content.BroadcastReceiver
import android.content.IntentFilter
import android.os.Environment
import android.provider.Settings
import androidx.core.content.ContextCompat
import java.net.HttpURLConnection
import java.net.URL
import android.app.AlarmManager
import android.app.PendingIntent
import android.app.TimePickerDialog
import android.Manifest
import android.content.pm.PackageManager
import java.util.Calendar
import android.widget.Toast
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.os.Build
import android.content.Context
import android.graphics.Color as AndroidColor
import android.net.Uri
import android.os.Bundle
import android.speech.SpeechRecognizer
import android.speech.RecognitionListener
import android.view.View
import android.view.ViewGroup
import android.webkit.CookieManager
import android.webkit.JavascriptInterface
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.widget.ProgressBar
import android.widget.TextView
import androidx.activity.OnBackPressedCallback
import androidx.activity.ComponentActivity
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import org.json.JSONObject

/**
 * Android shell for the canonical Cześć Amigo web experience.
 *
 * The website is the single source of truth for screens, learning content,
 * passport, missions, styling and account UI. Android supplies only platform
 * integration such as system speech recognition and navigation.
 */
class MainActivity : ComponentActivity() {
    private lateinit var webView: WebView
    private lateinit var progressBar: ProgressBar
    private lateinit var errorView: TextView
    private var speechRecognizer: SpeechRecognizer? = null
    private var pendingSpeechRequestId: String? = null
    private var pendingSpeechLanguage: String = "pl-PL"
    private var pageLoaded = false
    private var updateDownloadId: Long = -1L
    private var pendingInstallUri: Uri? = null
    private var updateReceiverRegistered = false

    private val updateDownloadReceiver = object : BroadcastReceiver() {
        override fun onReceive(context: Context?, intent: Intent?) {
            val completedId = intent?.getLongExtra(DownloadManager.EXTRA_DOWNLOAD_ID, -1L) ?: -1L
            if (completedId != updateDownloadId || completedId < 0L) return
            val manager = getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager
            val query = DownloadManager.Query().setFilterById(completedId)
            manager.query(query)?.use { cursor ->
                if (!cursor.moveToFirst()) return
                val statusIndex = cursor.getColumnIndex(DownloadManager.COLUMN_STATUS)
                val status = if (statusIndex >= 0) cursor.getInt(statusIndex) else -1
                if (status != DownloadManager.STATUS_SUCCESSFUL) {
                    Toast.makeText(this@MainActivity, "No se pudo descargar la actualización.", Toast.LENGTH_LONG).show()
                    return
                }
            }
            pendingInstallUri = manager.getUriForDownloadedFile(completedId)
            getSharedPreferences("czesc_amigo_native", MODE_PRIVATE).edit().remove("update_download_id").apply()
            updateDownloadId = -1L
            if (pendingInstallUri == null) {
                Toast.makeText(this@MainActivity, "No se pudo abrir el archivo descargado.", Toast.LENGTH_LONG).show()
            } else {
                installDownloadedUpdateIfAllowed()
            }
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        window.statusBarColor = AndroidColor.rgb(231, 236, 217)
        window.navigationBarColor = AndroidColor.WHITE
        @Suppress("DEPRECATION")
        run {
            window.decorView.systemUiVisibility =
                View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR or View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR
        }

        val root = FrameLayout(this)
        webView = WebView(this)
        progressBar = ProgressBar(this, null, android.R.attr.progressBarStyleHorizontal).apply {
            isIndeterminate = false
            max = 100
            progress = 0
            visibility = View.VISIBLE
        }
        root.addView(
            webView,
            FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
        )
        root.addView(
            progressBar,
            FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                dp(3)
            )
        )
        errorView = TextView(this).apply {
            text = "No se pudo conectar con Cześć Amigo.\nComprueba tu conexión y toca aquí para volver a intentar."
            textSize = 16f
            setTextColor(AndroidColor.rgb(36, 49, 38))
            gravity = android.view.Gravity.CENTER
            setPadding(dp(28), dp(28), dp(28), dp(28))
            setBackgroundColor(AndroidColor.rgb(243, 245, 233))
            visibility = View.GONE
            setOnClickListener {
                visibility = View.GONE
                progressBar.visibility = View.VISIBLE
                webView.reload()
            }
        }
        root.addView(
            errorView,
            FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
        )
        setContentView(root)
        // Android 15+ edge-to-edge: keep the web app clear of system bars.
        ViewCompat.setOnApplyWindowInsetsListener(root) { view, insets ->
            val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars())
            view.setPadding(bars.left, bars.top, bars.right, bars.bottom)
            insets
        }
        ViewCompat.requestApplyInsets(root)

        configureWebView()
        webView.addJavascriptInterface(
            NativeSpeechBridge(
                onStart = { language, requestId -> launchSystemSpeech(language, requestId) },
                onStop = { requestId, abort -> stopSystemSpeech(requestId, abort) }
            ),
            "CzescAndroidSpeech"
        )
        webView.addJavascriptInterface(AndroidHapticsBridge(this), "CzescAndroid")
        webView.addJavascriptInterface(AndroidNotificationsBridge(this), "CzescAndroidNotifications")
        webView.loadUrl("$SITE_URL?app=android")
        if (BuildConfig.ENABLE_GITHUB_UPDATER) {
            updateDownloadId = getSharedPreferences("czesc_amigo_native", MODE_PRIVATE).getLong("update_download_id", -1L)
            registerUpdateDownloadReceiver()
            checkForAppUpdate()
        }

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (::webView.isInitialized && webView.canGoBack()) {
                    webView.goBack()
                } else if (pageLoaded) {
                    webView.evaluateJavascript(
                        "(function(){var s=document.querySelector('[data-screen=\"inicio\"]');" +
                            "var active=document.querySelector('.app-screen:not([hidden])');" +
                            "if(active&&active.dataset.screen!=='inicio'){" +
                            "var b=document.querySelector('[data-view=\"inicio\"]');if(b)b.click();return true;}return false;})()",
                        null
                    )
                } else {
                    finish()
                }
            }
        })
    }

    private fun registerUpdateDownloadReceiver() {
        if (updateReceiverRegistered) return
        val filter = IntentFilter(DownloadManager.ACTION_DOWNLOAD_COMPLETE)
        ContextCompat.registerReceiver(this, updateDownloadReceiver, filter, ContextCompat.RECEIVER_EXPORTED)
        updateReceiverRegistered = true
    }

    private fun checkForAppUpdate() {
        val prefs = getSharedPreferences("czesc_amigo_native", MODE_PRIVATE)
        val lastCheck = prefs.getLong("last_update_check", 0L)
        if (System.currentTimeMillis() - lastCheck < 12L * 60L * 60L * 1000L) return
        prefs.edit().putLong("last_update_check", System.currentTimeMillis()).apply()

        Thread {
            var connection: HttpURLConnection? = null
            try {
                connection = (URL("$GITHUB_RELEASES_URL/latest").openConnection() as HttpURLConnection).apply {
                    connectTimeout = 8000
                    readTimeout = 8000
                    setRequestProperty("Accept", "application/vnd.github+json")
                    setRequestProperty("User-Agent", "CzescAmigo-Android")
                }
                if (connection.responseCode !in 200..299) return@Thread
                val release = JSONObject(connection.inputStream.bufferedReader().use { it.readText() })
                val remoteTag = release.optString("tag_name")
                if (remoteTag.isBlank() || !isRemoteVersionNewer(remoteTag, BuildConfig.VERSION_NAME)) return@Thread
                val assets = release.optJSONArray("assets") ?: return@Thread
                var apkUrl = ""
                for (index in 0 until assets.length()) {
                    val asset = assets.optJSONObject(index) ?: continue
                    val name = asset.optString("name")
                    if (name.endsWith(".apk", ignoreCase = true)) {
                        apkUrl = asset.optString("browser_download_url")
                        if (apkUrl.isNotBlank()) break
                    }
                }
                if (apkUrl.isBlank()) return@Thread
                val notes = release.optString("body").take(1200)
                runOnUiThread {
                    if (isFinishing || isDestroyed) return@runOnUiThread
                    AlertDialog.Builder(this)
                        .setTitle("¡Alex tiene una actualización!")
                        .setMessage(
                            "Cześć Amigo $remoteTag está disponible.\n\n" +
                                (if (notes.isBlank()) "Incluye mejoras y correcciones." else notes) +
                                "\n\nPuedes descargarla ahora. Android te pedirá confirmar la instalación."
                        )
                        .setNegativeButton("Más tarde", null)
                        .setPositiveButton("Descargar") { _, _ -> downloadAppUpdate(apkUrl, remoteTag) }
                        .show()
                }
            } catch (_: Exception) {
                // La comprobación es opcional: un fallo de red nunca bloquea el aprendizaje.
            } finally {
                connection?.disconnect()
            }
        }.start()
    }

    private fun isRemoteVersionNewer(remoteTag: String, installedVersion: String): Boolean {
        fun parts(value: String): List<Int> =
            Regex("\\d+").findAll(value).mapNotNull { it.value.toIntOrNull() }.toList()
        val remote = parts(remoteTag)
        val installed = parts(installedVersion)
        if (remote.isEmpty()) return false
        for (index in 0 until maxOf(remote.size, installed.size)) {
            val r = remote.getOrElse(index) { 0 }
            val i = installed.getOrElse(index) { 0 }
            if (r != i) return r > i
        }
        return false
    }

    private fun downloadAppUpdate(apkUrl: String, version: String) {
        try {
            val request = DownloadManager.Request(Uri.parse(apkUrl)).apply {
                setTitle("Cześć Amigo $version")
                setDescription("Descargando actualización de Cześć Amigo…")
                setNotificationVisibility(DownloadManager.Request.VISIBILITY_VISIBLE_NOTIFY_COMPLETED)
                setDestinationInExternalFilesDir(
                    this@MainActivity,
                    Environment.DIRECTORY_DOWNLOADS,
                    "czesc-amigo-update.apk"
                )
                setMimeType("application/vnd.android.package-archive")
            }
            val manager = getSystemService(Context.DOWNLOAD_SERVICE) as DownloadManager
            updateDownloadId = manager.enqueue(request)
            getSharedPreferences("czesc_amigo_native", MODE_PRIVATE)
                .edit().putLong("update_download_id", updateDownloadId).apply()
            Toast.makeText(this, "Descargando actualización…", Toast.LENGTH_LONG).show()
        } catch (_: Exception) {
            Toast.makeText(this, "No se pudo iniciar la descarga.", Toast.LENGTH_LONG).show()
        }
    }

    private fun installDownloadedUpdateIfAllowed() {
        val apkUri = pendingInstallUri ?: return
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && !packageManager.canRequestPackageInstalls()) {
            AlertDialog.Builder(this)
                .setTitle("Permitir actualización")
                .setMessage("Android necesita tu permiso para instalar actualizaciones descargadas desde Cześć Amigo.")
                .setNegativeButton("Ahora no", null)
                .setPositiveButton("Abrir ajustes") { _, _ ->
                    try {
                        startActivity(
                            Intent(
                                Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                                Uri.parse("package:$packageName")
                            )
                        )
                    } catch (_: Exception) {
                        Toast.makeText(this, "Activa «Instalar aplicaciones desconocidas» para Cześć Amigo.", Toast.LENGTH_LONG).show()
                    }
                }
                .show()
            return
        }
        try {
            val installIntent = Intent(Intent.ACTION_VIEW).apply {
                setDataAndType(apkUri, "application/vnd.android.package-archive")
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            startActivity(installIntent)
            pendingInstallUri = null
        } catch (_: Exception) {
            Toast.makeText(this, "No se pudo abrir el instalador de Android.", Toast.LENGTH_LONG).show()
        }
    }

    override fun onResume() {
        super.onResume()
        if (pendingInstallUri != null) installDownloadedUpdateIfAllowed()
    }

    private fun configureWebView() {
        CookieManager.getInstance().setAcceptCookie(true)
        CookieManager.getInstance().setAcceptThirdPartyCookies(webView, false)

        webView.apply {
            setBackgroundColor(AndroidColor.rgb(231, 236, 217))
            isVerticalScrollBarEnabled = false
            isHorizontalScrollBarEnabled = false
            overScrollMode = View.OVER_SCROLL_NEVER
            settings.apply {
                javaScriptEnabled = true
                domStorageEnabled = true
                databaseEnabled = true
                loadsImagesAutomatically = true
                blockNetworkImage = false
                javaScriptCanOpenWindowsAutomatically = false
                setSupportMultipleWindows(false)
                mediaPlaybackRequiresUserGesture = false
                setSupportZoom(false)
                builtInZoomControls = false
                displayZoomControls = false
                cacheMode = WebSettings.LOAD_DEFAULT
                mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
                allowFileAccess = false
                allowContentAccess = false
                safeBrowsingEnabled = true
                userAgentString = "$userAgentString CzescAmigoAndroid/1.0"
            }
            webChromeClient = object : WebChromeClient() {
                override fun onProgressChanged(view: WebView?, newProgress: Int) {
                    progressBar.progress = newProgress
                    progressBar.visibility = if (newProgress >= 100) View.GONE else View.VISIBLE
                }

                override fun onConsoleMessage(message: android.webkit.ConsoleMessage): Boolean {
                    android.util.Log.d(
                        "CzescAmigoWeb",
                        "${message.message()} -- ${message.sourceId()}:${message.lineNumber()}"
                    )
                    return true
                }
            }
            webViewClient = object : WebViewClient() {
                override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                    return routeUrl(request.url)
                }

                @Suppress("DEPRECATION")
                override fun shouldOverrideUrlLoading(view: WebView, url: String): Boolean {
                    return routeUrl(Uri.parse(url))
                }

                override fun onPageFinished(view: WebView, url: String) {
                    super.onPageFinished(view, url)
                    pageLoaded = true
                    errorView.visibility = View.GONE
                    installAndroidSpeechFallback()
                    installAndroidNativeControls()
                    normalizeLinksForSingleWindow()
                }

                override fun onReceivedError(
                    view: WebView,
                    request: WebResourceRequest,
                    error: WebResourceError
                ) {
                    super.onReceivedError(view, request, error)
                    if (request.isForMainFrame) {
                        progressBar.visibility = View.GONE
                        errorView.visibility = View.VISIBLE
                        android.util.Log.e(
                            "CzescAmigoWeb",
                            "No se pudo cargar Cześć Amigo: ${error.description}"
                        )
                    }
                }
            }
        }
    }

    private fun routeUrl(uri: Uri): Boolean {
        val host = uri.host?.lowercase().orEmpty()
        if (uri.scheme == "https" && (host == SITE_HOST || host == "www.$SITE_HOST")) {
            return false
        }
        if (uri.scheme == "http" && host == SITE_HOST) {
            webView.loadUrl(uri.buildUpon().scheme("https").build().toString())
            return true
        }
        if (uri.scheme == "about" || uri.scheme == "blob" || uri.scheme == "data") return false
        return try {
            val intent = if (uri.scheme == "mailto" || uri.scheme == "tel") {
                Intent(Intent.ACTION_VIEW, uri)
            } else {
                Intent(Intent.ACTION_VIEW, uri)
            }
            startActivity(intent)
            true
        } catch (_: Exception) {
            true
        }
    }

    private fun installAndroidSpeechFallback() {
        val bridge = """
            (function(){
              if(!window.CzescAndroidSpeech) return;
              const instances = new Map();
              let nextId = 0;
              // La escucha se muestra en la propia tarjeta de vocabulario.
              // No crear diálogos, capas ni ventanas superpuestas.
              function updateSpeechPanel(status){}
              function hideSpeechPanel(){}
              class CzescRecognition {
                constructor(){
                  this.lang='pl-PL'; this.continuous=false; this.interimResults=false;
                  this.maxAlternatives=1; this.onstart=null; this.onresult=null;
                  this.onerror=null; this.onend=null; this.__id=null;
                }
                start(){
                  if(this.__id) return;
                  const id='ca-speech-'+(++nextId);
                  this.__id=id; instances.set(id,this);
                  if(this.onstart)this.onstart();
                  try { window.CzescAndroidSpeech.start(this.lang||'pl-PL',id); }
                  catch(e){ this.__id=null; instances.delete(id); if(this.onerror)this.onerror({error:'not-allowed',message:String(e)}); if(this.onend)this.onend(); }
                }
                stop(){ if(this.__id && window.CzescAndroidSpeech) window.CzescAndroidSpeech.stop(this.__id); }
                abort(){
                  if(this.__id){
                    const id=this.__id;
                    if(window.CzescAndroidSpeech)window.CzescAndroidSpeech.abort(id);
                    instances.delete(id);this.__id=null;if(this.onend)this.onend();
                  }
                }
              }
              window.SpeechRecognition=CzescRecognition;
              window.webkitSpeechRecognition=CzescRecognition;
              window.__caNativeSpeechStatus=function(id,status){
                if(instances.has(id))updateSpeechPanel(status);
              };
              window.__caNativeSpeechResult=function(id,transcript,confidence){
                const instance=instances.get(id); if(!instance)return;
                instances.delete(id); instance.__id=null;
                const alternative={transcript:transcript,confidence:confidence||0};
                const result=[alternative]; result.isFinal=true; result.length=1;
                const results=[result]; results.length=1;
                if(instance.onresult)instance.onresult({results:results,resultIndex:0});
                if(instance.onend)instance.onend();
              };
              window.__caNativeSpeechError=function(id,code){
                const instance=instances.get(id); if(!instance)return;
                instances.delete(id); instance.__id=null;
                if(instance.onerror)instance.onerror({error:code||'network'});
                if(instance.onend)instance.onend();
              };
            })();
        """.trimIndent()
        webView.evaluateJavascript(bridge, null)
    }

    private fun installAndroidNativeControls() {
        webView.evaluateJavascript("""
            (function(){
              if(window.CzescAndroid && !window.__caHapticsBound){
                window.__caHapticsBound=true;
                document.addEventListener('click',function(event){
                  var target=event.target;
                  var control=target&&target.closest('button,a,[role="button"]');
                  if(!control||control.disabled||control.getAttribute('aria-disabled')==='true')return;
                  if(target&&/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))return;
                  try{window.CzescAndroid.vibrate('tap')}catch(e){}
                },true);
              }
              if(!window.CzescAndroidNotifications||document.getElementById('ca-android-reminder'))return;
              var home=document.querySelector('[data-screen="inicio"]');
              var anchor=home&&home.querySelector('.progress');
              if(!anchor)return;
              var wrap=document.createElement('section');
              wrap.id='ca-android-reminder';
              wrap.setAttribute('aria-label','Recordatorios de estudio');
              wrap.style.cssText='display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin:12px 0 18px;padding:12px;border:1px solid #dce5d2;border-radius:16px;background:rgba(255,255,255,.82)';
              var copy=document.createElement('div');
              copy.style.cssText='flex:1 1 150px;color:#40543e;font-size:12px;line-height:1.35';
              copy.innerHTML='<strong style="display:block;font-size:13px;margin-bottom:3px">Recordatorio de estudio</strong>Alex puede avisarte cada día para practicar polaco.';
              var choose=document.createElement('button');
              choose.type='button';choose.textContent='🔔 Configurar';
              choose.style.cssText='padding:10px 12px;border:1px solid #c9d9b8;border-radius:12px;background:linear-gradient(145deg,#edf5df,#c9dfa9);color:#354b30;font-weight:750;font-size:12px';
              choose.onclick=function(){window.CzescAndroidNotifications.chooseDailyReminder()};
              var disable=document.createElement('button');
              disable.type='button';disable.textContent='Desactivar';
              disable.style.cssText='padding:10px 11px;border:1px solid #d8ded2;border-radius:12px;background:#fff;color:#65715f;font-weight:650;font-size:12px';
              disable.onclick=function(){window.CzescAndroidNotifications.disableDailyReminder()};
              wrap.append(copy,choose,disable);
              anchor.insertAdjacentElement('afterend',wrap);
            })();
        """.trimIndent(), null)
    }

    private fun normalizeLinksForSingleWindow() {
        webView.evaluateJavascript(
            "document.querySelectorAll('a[target=_blank]').forEach(function(a){a.removeAttribute('target');});",
            null
        )
    }

    private fun launchSystemSpeech(language: String, requestId: String) {
        runOnUiThread {
            if (pendingSpeechRequestId != null) {
                deliverSpeechError(requestId, "busy")
                return@runOnUiThread
            }
            if (!SpeechRecognizer.isRecognitionAvailable(this)) {
                deliverSpeechError(requestId, "service-not-allowed")
                return@runOnUiThread
            }
            pendingSpeechRequestId = requestId
            pendingSpeechLanguage = language.ifBlank { "pl-PL" }
            if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) != PackageManager.PERMISSION_GRANTED) {
                requestPermissions(arrayOf(Manifest.permission.RECORD_AUDIO), SPEECH_PERMISSION_REQUEST)
                return@runOnUiThread
            }
            startNativeSpeechRecognition()
        }
    }

    private fun startNativeSpeechRecognition() {
        val requestId = pendingSpeechRequestId ?: return
        try {
            speechRecognizer?.destroy()
            speechRecognizer = SpeechRecognizer.createSpeechRecognizer(this).apply {
                setRecognitionListener(object : RecognitionListener {
                    override fun onReadyForSpeech(params: Bundle?) {
                        deliverSpeechStatus(requestId, "listening")
                    }
                    override fun onBeginningOfSpeech() {
                        deliverSpeechStatus(requestId, "hearing")
                    }
                    override fun onRmsChanged(rmsdB: Float) {
                        deliverSpeechStatus(requestId, "hearing")
                    }
                    override fun onBufferReceived(buffer: ByteArray?) {}
                    override fun onEndOfSpeech() {
                        deliverSpeechStatus(requestId, "processing")
                    }
                    override fun onError(error: Int) {
                        val code = when (error) {
                            SpeechRecognizer.ERROR_AUDIO -> "audio-capture"
                            SpeechRecognizer.ERROR_CLIENT -> "aborted"
                            SpeechRecognizer.ERROR_INSUFFICIENT_PERMISSIONS -> "not-allowed"
                            SpeechRecognizer.ERROR_NETWORK, SpeechRecognizer.ERROR_NETWORK_TIMEOUT -> "network"
                            SpeechRecognizer.ERROR_NO_MATCH, SpeechRecognizer.ERROR_SPEECH_TIMEOUT -> "no-speech"
                            SpeechRecognizer.ERROR_LANGUAGE_NOT_SUPPORTED,
                            SpeechRecognizer.ERROR_LANGUAGE_UNAVAILABLE -> "language-not-supported"
                            else -> "service-not-allowed"
                        }
                        if (pendingSpeechRequestId == requestId) {
                            pendingSpeechRequestId = null
                            deliverSpeechError(requestId, code)
                        }
                        speechRecognizer?.destroy()
                        speechRecognizer = null
                    }
                    override fun onResults(results: Bundle?) {
                        val phrases = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)
                        val scores = results?.getFloatArray(SpeechRecognizer.CONFIDENCE_SCORES)
                        val transcript = phrases?.firstOrNull().orEmpty()
                        if (pendingSpeechRequestId == requestId) {
                            pendingSpeechRequestId = null
                            if (transcript.isNotBlank()) {
                                deliverSpeechResult(requestId, transcript, scores?.firstOrNull()?.toDouble() ?: 0.0)
                            } else {
                                deliverSpeechError(requestId, "no-speech")
                            }
                        }
                        speechRecognizer?.destroy()
                        speechRecognizer = null
                    }
                    override fun onPartialResults(partialResults: Bundle?) {
                        val partial = partialResults?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull()
                        if (!partial.isNullOrBlank()) deliverSpeechStatus(requestId, "hearing")
                    }
                    override fun onEvent(eventType: Int, params: Bundle?) {}
                })
                val intent = Intent(android.speech.RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                    putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE_MODEL, android.speech.RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                    putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE, pendingSpeechLanguage)
                    putExtra(android.speech.RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, pendingSpeechLanguage)
                    putExtra(android.speech.RecognizerIntent.EXTRA_MAX_RESULTS, 3)
                    putExtra(android.speech.RecognizerIntent.EXTRA_PARTIAL_RESULTS, true)
                }
                startListening(intent)
            }
        } catch (_: Exception) {
            pendingSpeechRequestId = null
            deliverSpeechError(requestId, "not-allowed")
            speechRecognizer?.destroy()
            speechRecognizer = null
        }
    }

    private fun stopSystemSpeech(requestId: String, abort: Boolean = false) {
        runOnUiThread {
            if (pendingSpeechRequestId != requestId) return@runOnUiThread
            if (abort) {
                speechRecognizer?.cancel()
                pendingSpeechRequestId = null
                speechRecognizer?.destroy()
                speechRecognizer = null
                deliverSpeechError(requestId, "aborted")
            } else {
                speechRecognizer?.stopListening()
            }
        }
    }

    private fun deliverSpeechResult(requestId: String, transcript: String, confidence: Double) {
        val id = JSONObject.quote(requestId)
        val text = JSONObject.quote(transcript)
        webView.post {
            webView.evaluateJavascript(
                "window.__caNativeSpeechResult && window.__caNativeSpeechResult($id,$text,$confidence);",
                null
            )
        }
    }

    private fun deliverSpeechError(requestId: String, error: String) {
        val id = JSONObject.quote(requestId)
        val code = JSONObject.quote(error)
        webView.post {
            webView.evaluateJavascript(
                "window.__caNativeSpeechError && window.__caNativeSpeechError($id,$code);",
                null
            )
        }
    }

    private fun deliverSpeechStatus(requestId: String, status: String) {
        val id = JSONObject.quote(requestId)
        val state = JSONObject.quote(status)
        webView.post {
            webView.evaluateJavascript(
                "window.__caNativeSpeechStatus && window.__caNativeSpeechStatus($id,$state);",
                null
            )
        }
    }

    private fun dp(value: Int): Int = (value * resources.displayMetrics.density).toInt()

    override fun onDestroy() {
        if (updateReceiverRegistered) {
            try { unregisterReceiver(updateDownloadReceiver) } catch (_: Exception) { }
            updateReceiverRegistered = false
        }
        if (::webView.isInitialized) {
            speechRecognizer?.cancel()
            speechRecognizer?.destroy()
            speechRecognizer = null
            pendingSpeechRequestId = null
            webView.removeJavascriptInterface("CzescAndroidSpeech")
            webView.removeJavascriptInterface("CzescAndroid")
            webView.removeJavascriptInterface("CzescAndroidNotifications")
            webView.stopLoading()
            webView.loadUrl("about:blank")
            webView.clearHistory()
            webView.removeAllViews()
            webView.destroy()
        }
        super.onDestroy()
    }

    private class AndroidNotificationsBridge(private val activity: MainActivity) {
        @JavascriptInterface fun chooseDailyReminder() { activity.runOnUiThread { activity.chooseDailyReminder() } }
        @JavascriptInterface fun disableDailyReminder() { activity.disableDailyReminder() }
    }

    private fun chooseDailyReminder() {
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(arrayOf(Manifest.permission.POST_NOTIFICATIONS), 6201)
            return
        }
        showReminderTimePicker()
    }

    private fun showReminderTimePicker() {
        TimePickerDialog(this, { _, hour, minute ->
            val intent = Intent(this, DailyReminderReceiver::class.java).apply {
                putExtra(DailyReminderReceiver.EXTRA_TITLE, "¡Alex te espera!")
                putExtra(DailyReminderReceiver.EXTRA_BODY, "Es hora de practicar un poco de polaco en Cześć Amigo.")
            }
            val pending = PendingIntent.getBroadcast(this, 6202, intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
            val next = Calendar.getInstance().apply {
                set(Calendar.HOUR_OF_DAY, hour); set(Calendar.MINUTE, minute); set(Calendar.SECOND, 0); set(Calendar.MILLISECOND, 0)
                if (timeInMillis <= System.currentTimeMillis()) add(Calendar.DAY_OF_YEAR, 1)
            }
            (getSystemService(Context.ALARM_SERVICE) as AlarmManager).setInexactRepeating(AlarmManager.RTC_WAKEUP, next.timeInMillis, AlarmManager.INTERVAL_DAY, pending)
            getSharedPreferences("czesc_amigo_native", MODE_PRIVATE).edit().putBoolean("reminder_enabled", true).apply()
            Toast.makeText(this, "Recordatorio diario activado", Toast.LENGTH_SHORT).show()
        }, 19, 0, true).apply { setTitle("¿A qué hora quieres practicar?"); show() }
    }

    private fun disableDailyReminder() {
        val intent = Intent(this, DailyReminderReceiver::class.java)
        val pending = PendingIntent.getBroadcast(this, 6202, intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        (getSystemService(Context.ALARM_SERVICE) as AlarmManager).cancel(pending)
        getSharedPreferences("czesc_amigo_native", MODE_PRIVATE).edit().putBoolean("reminder_enabled", false).apply()
        runOnUiThread { Toast.makeText(this, "Recordatorio desactivado", Toast.LENGTH_SHORT).show() }
    }

    override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<String>, grantResults: IntArray) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode == SPEECH_PERMISSION_REQUEST) {
            val requestId = pendingSpeechRequestId
            if (requestId != null) {
                if (grantResults.firstOrNull() == PackageManager.PERMISSION_GRANTED) {
                    startNativeSpeechRecognition()
                } else {
                    pendingSpeechRequestId = null
                    deliverSpeechError(requestId, "not-allowed")
                }
            }
        }
        if (requestCode == 6201 && grantResults.firstOrNull() == PackageManager.PERMISSION_GRANTED) showReminderTimePicker()
    }

    private class AndroidHapticsBridge(private val activity: MainActivity) {
        @JavascriptInterface fun vibrate(kind: String) {
            val pattern = if (kind == "success") longArrayOf(0, 35, 45, 70) else longArrayOf(0, 18)
            try {
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                    val manager = activity.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as VibratorManager
                    manager.defaultVibrator.vibrate(VibrationEffect.createWaveform(pattern, -1))
                } else {
                    @Suppress("DEPRECATION")
                    (activity.getSystemService(Context.VIBRATOR_SERVICE) as Vibrator).vibrate(VibrationEffect.createWaveform(pattern, -1))
                }
            } catch (_: Exception) { }
        }
    }

    private class NativeSpeechBridge(
        private val onStart: (language: String, requestId: String) -> Unit,
        private val onStop: (requestId: String, abort: Boolean) -> Unit
    ) {
        @JavascriptInterface
        fun start(language: String, requestId: String) {
            onStart(language.take(20), requestId.take(80))
        }

        @JavascriptInterface
        fun stop(requestId: String) {
            onStop(requestId.take(80), false)
        }

        @JavascriptInterface
        fun abort(requestId: String) {
            onStop(requestId.take(80), true)
        }
    }

    companion object {
        private const val SPEECH_PERMISSION_REQUEST = 6202
        private const val SITE_HOST = "heverhumo-cpu.github.io"
        private const val GITHUB_RELEASES_URL = "https://api.github.com/repos/heverhumo-cpu/heverhumo-cpu.github.io/releases"
        private const val SITE_URL = "https://heverhumo-cpu.github.io/"
    }
}
