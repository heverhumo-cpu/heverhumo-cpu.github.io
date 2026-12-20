package com.heverhumo.cesciamigo

import android.content.Intent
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
import android.speech.RecognizerIntent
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
import androidx.activity.result.ActivityResultLauncher
import androidx.activity.result.contract.ActivityResultContracts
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
    private lateinit var speechLauncher: ActivityResultLauncher<Intent>
    private var pendingSpeechRequestId: String? = null
    private var pageLoaded = false

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        window.statusBarColor = AndroidColor.rgb(231, 236, 217)
        window.navigationBarColor = AndroidColor.WHITE
        @Suppress("DEPRECATION")
        run {
            window.decorView.systemUiVisibility =
                View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR or View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR
        }

        speechLauncher = registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { result ->
            val requestId = pendingSpeechRequestId ?: return@registerForActivityResult
            pendingSpeechRequestId = null
            if (result.resultCode == RESULT_OK) {
                val data = result.data
                val phrases = data?.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS)
                val scores = data?.getFloatArrayExtra(RecognizerIntent.EXTRA_CONFIDENCE_SCORES)
                val transcript = phrases?.firstOrNull().orEmpty()
                if (transcript.isNotBlank()) {
                    val confidence = scores?.firstOrNull()?.toDouble() ?: 0.0
                    deliverSpeechResult(requestId, transcript, confidence)
                } else {
                    deliverSpeechError(requestId, "no-speech")
                }
            } else {
                deliverSpeechError(requestId, "aborted")
            }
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
            NativeSpeechBridge { language, requestId -> launchSystemSpeech(language, requestId) },
            "CzescAndroidSpeech"
        )
        webView.addJavascriptInterface(AndroidHapticsBridge(this), "CzescAndroid")
        webView.addJavascriptInterface(AndroidNotificationsBridge(this), "CzescAndroidNotifications")
        webView.loadUrl("$SITE_URL?app=android")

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

    private fun configureWebView() {
        CookieManager.getInstance().setAcceptCookie(true)
        CookieManager.getInstance().setAcceptThirdPartyCookies(webView, true)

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
                abort(){ if(this.__id){ instances.delete(this.__id); this.__id=null; if(this.onend)this.onend(); } }
              }
              window.SpeechRecognition=CzescRecognition;
              window.webkitSpeechRecognition=CzescRecognition;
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
        webView.evaluateJavascript("(function(){if(!window.CzescAndroidNotifications||document.getElementById('ca-android-reminder'))return;var home=document.querySelector('[data-screen=\\\"inicio\\\"]');var p=home&&home.querySelector('.progress');if(!p)return;var b=document.createElement('button');b.id='ca-android-reminder';b.type='button';b.textContent='Configurar recordatorio diario';b.style.cssText='display:block;width:100%;margin:14px 0;padding:13px;border:1px solid #d5dfcc;border-radius:15px;background:#fff;color:#40543e;font-weight:700';b.onclick=function(){window.CzescAndroidNotifications.chooseDailyReminder()};p.insertAdjacentElement('afterend',b);})();", null)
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
            pendingSpeechRequestId = requestId
            val intent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
                putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
                putExtra(RecognizerIntent.EXTRA_LANGUAGE, language.ifBlank { "pl-PL" })
                putExtra(RecognizerIntent.EXTRA_LANGUAGE_PREFERENCE, language.ifBlank { "pl-PL" })
                putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 3)
                putExtra(RecognizerIntent.EXTRA_PARTIAL_RESULTS, false)
                putExtra(RecognizerIntent.EXTRA_PROMPT, "Di la frase en polaco")
            }
            try {
                speechLauncher.launch(intent)
            } catch (_: Exception) {
                pendingSpeechRequestId = null
                deliverSpeechError(requestId, "not-allowed")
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

    private fun dp(value: Int): Int = (value * resources.displayMetrics.density).toInt()

    override fun onDestroy() {
        if (::webView.isInitialized) {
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

    override fun onRequestPermissionsResult(requestCode: Int, permissions: Array<out String>, grantResults: IntArray) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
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
        private val onStart: (language: String, requestId: String) -> Unit
    ) {
        @JavascriptInterface
        fun start(language: String, requestId: String) {
            onStart(language.take(20), requestId.take(80))
        }

        @JavascriptInterface
        fun stop(@Suppress("UNUSED_PARAMETER") requestId: String) {
            // The system recognizer owns the recording session and its UI.
        }
    }

    companion object {
        private const val SITE_HOST = "heverhumo-cpu.github.io"
        private const val SITE_URL = "https://heverhumo-cpu.github.io/"
    }
}
