package com.heverhumo.cesciamigo.passport

import android.webkit.WebChromeClient
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.viewinterop.AndroidView
import androidx.compose.ui.unit.Dp
import org.json.JSONArray
import org.json.JSONObject

internal data class PassportMapPoint(val name: String, val latitude: Double, val longitude: Double, val description: String = "")

@Composable
internal fun PassportMapView(points: List<PassportMapPoint>, height: Dp, modifier: Modifier = Modifier) {
    val first = points.firstOrNull() ?: return
    val markers = JSONArray().apply {
        points.forEach { point -> put(JSONObject().put("name", point.name).put("lat", point.latitude).put("lon", point.longitude).put("description", point.description)) }
    }
    val html = """
        <!doctype html><html lang="es"><head>
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">
        <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">
        <style>
          html,body,#map{height:100%;width:100%;margin:0;background:#eef3e7}
          .leaflet-container{font-family:Arial,sans-serif}
          .leaflet-popup-content-wrapper{border-radius:12px}
          .leaflet-popup-content{font-size:13px;line-height:1.4}
          .pin{background:#e97820;border:3px solid #fff;border-radius:50%;width:18px;height:18px;box-shadow:0 2px 8px #26372d66}
          .leaflet-control-attribution{font-size:9px!important}
        </style></head><body>
        <div id="map" role="application" aria-label="Mapa interactivo con puntos de interés"></div>
        <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script><script>
          const points = $markers;
          const map = L.map('map',{zoomControl:true,scrollWheelZoom:false}).setView([${first.latitude},${first.longitude}],${if(points.size>5)6 else 14});
          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'}).addTo(map);
          const bounds=[];
          points.forEach((p,i)=>{
            const marker=L.marker([p.lat,p.lon],{icon:L.divIcon({className:'',html:'<div class="pin"></div>',iconSize:[18,18],iconAnchor:[9,9]})}).addTo(map);
            marker.bindPopup('<strong>'+String(p.name).replace(/[<>&]/g,'')+'</strong><br>'+String(p.description||'').replace(/[<>&]/g,''));
            if(i===0) marker.openPopup();
            bounds.push([p.lat,p.lon]);
          });
          if(points.length>1) map.fitBounds(bounds,{padding:[28,28],maxZoom:13});
          setTimeout(()=>map.invalidateSize(),250);
        </script></body></html>
    """.trimIndent()
    AndroidView(
        modifier = modifier.fillMaxWidth().height(height),
        factory = { context -> WebView(context).apply {
            webViewClient = WebViewClient()
            webChromeClient = WebChromeClient()
            settings.javaScriptEnabled = true
            settings.domStorageEnabled = true
            settings.allowFileAccess = false
            settings.allowContentAccess = false
            setBackgroundColor(android.graphics.Color.rgb(238,243,231))
            loadDataWithBaseURL("https://www.openstreetmap.org/", html, "text/html", "UTF-8", null)
        } },
        update = { webView ->
            if (webView.tag != markers.toString()) {
                webView.tag = markers.toString()
                webView.loadDataWithBaseURL("https://www.openstreetmap.org/", html, "text/html", "UTF-8", null)
            }
        }
    )
}


private class RegionSelectionBridge(private val onSelect: (String) -> Unit) {
    @android.webkit.JavascriptInterface
    fun select(id: String) {
        android.os.Handler(android.os.Looper.getMainLooper()).post { onSelect(id) }
    }
}

@Composable
internal fun PassportRegionMapView(
    selectedRegion: String,
    onSelect: (String) -> Unit,
    height: Dp,
    modifier: Modifier = Modifier
) {
    val context = androidx.compose.ui.platform.LocalContext.current
    val svg = remember {
        context.assets.open("voivodships-interactive.svg").bufferedReader(Charsets.UTF_8).use { it.readText() }
    }
    val html = remember(svg, selectedRegion) {
        """
        <!doctype html><html lang="es"><head>
        <meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no">
        <style>
          html,body,#map{margin:0;width:100%;height:100%;background:#fff}
          svg{width:100%;height:100%;display:block}
          path{cursor:pointer;outline:none}
          path:focus{stroke:#243126;stroke-width:5}
        </style></head><body><div id="map">$svg</div><script>
        document.querySelectorAll('path[data-region]').forEach(p=>{
          p.setAttribute('tabindex','0');
          p.setAttribute('role','button');
          p.addEventListener('click',()=>Native.select(p.dataset.region));
          p.addEventListener('keydown',e=>{
            if(e.key==='Enter'||e.key===' '){e.preventDefault();Native.select(p.dataset.region)}
          });
        });
        const active=document.querySelector('[data-region="$selectedRegion"]');
        if(active) active.classList.add('is-selected');
        </script></body></html>
        """.trimIndent()
    }
    AndroidView(
        modifier = modifier.fillMaxWidth().height(height),
        factory = { ctx ->
            WebView(ctx).apply {
                webViewClient = WebViewClient()
                settings.javaScriptEnabled = true
                settings.allowFileAccess = false
                settings.allowContentAccess = false
                addJavascriptInterface(RegionSelectionBridge(onSelect), "Native")
                setBackgroundColor(android.graphics.Color.WHITE)
                loadDataWithBaseURL("https://www.openstreetmap.org/", html, "text/html", "UTF-8", null)
            }
        },
        update = { webView ->
            if (webView.tag != selectedRegion) {
                webView.tag = selectedRegion
                webView.loadDataWithBaseURL("https://www.openstreetmap.org/", html, "text/html", "UTF-8", null)
            }
        }
    )
}
