package com.emixvi.app

import android.annotation.SuppressLint
import android.content.ActivityNotFoundException
import android.content.Intent
import android.graphics.Bitmap
import android.net.Uri
import android.os.Bundle
import android.view.View
import android.webkit.*
import android.widget.ProgressBar
import androidx.activity.OnBackPressedCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.activity.ComponentActivity
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen
import androidx.swiperefreshlayout.widget.SwipeRefreshLayout

// EmiX.VI Android entry point with website-aware deep links. Build revision 3.
class MainActivity : ComponentActivity() {
    private lateinit var webView: WebView
    private lateinit var refresh: SwipeRefreshLayout
    private lateinit var progress: ProgressBar
    private var uploadCallback: ValueCallback<Array<Uri>>? = null

    private val filePicker = registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { result ->
        val data = result.data
        val uris: Array<Uri>? = if (result.resultCode == RESULT_OK) {
            when {
                data?.clipData != null -> Array(data.clipData!!.itemCount) { i -> data.clipData!!.getItemAt(i).uri }
                data?.data != null -> arrayOf(data.data!!)
                else -> null
            }
        } else null
        uploadCallback?.onReceiveValue(uris)
        uploadCallback = null
    }

    private val homeUrl = "https://imanrevenge22-dot.github.io/gaming-ai-studio/gta-vi-database/"

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        installSplashScreen()
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        refresh = findViewById(R.id.refreshLayout)
        webView = findViewById(R.id.webView)
        progress = findViewById(R.id.progressBar)

        refresh.setColorSchemeResources(R.color.neon_red, R.color.neon_orange)
        refresh.setOnRefreshListener { webView.reload() }

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            databaseEnabled = true
            loadsImagesAutomatically = true
            mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
            allowFileAccess = false
            allowContentAccess = true
            javaScriptCanOpenWindowsAutomatically = false
            setSupportMultipleWindows(false)
            userAgentString = "$userAgentString EmiXVIAndroid/1.0"
        }

        webView.webViewClient = object : WebViewClient() {
            override fun onPageStarted(view: WebView?, url: String?, favicon: Bitmap?) {
                progress.visibility = View.VISIBLE
                super.onPageStarted(view, url, favicon)
            }

            override fun onPageFinished(view: WebView?, url: String?) {
                progress.visibility = View.GONE
                refresh.isRefreshing = false
                super.onPageFinished(view, url)
            }

            override fun onReceivedError(view: WebView?, request: WebResourceRequest?, error: WebResourceError?) {
                if (request?.isForMainFrame == true) {
                    refresh.isRefreshing = false
                    view?.loadDataWithBaseURL(null, offlineHtml(), "text/html", "UTF-8", null)
                }
                super.onReceivedError(view, request, error)
            }

            override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                val uri = request.url
                val host = uri.host.orEmpty()
                return when {
                    uri.scheme == "emixvi" -> { openInternal(uri); true }
                    host == "imanrevenge22-dot.github.io" -> false
                    uri.scheme == "http" || uri.scheme == "https" -> {
                        try { startActivity(Intent(Intent.ACTION_VIEW, uri)) } catch (_: ActivityNotFoundException) {}
                        true
                    }
                    else -> true
                }
            }
        }

        webView.webChromeClient = object : WebChromeClient() {
            override fun onProgressChanged(view: WebView?, newProgress: Int) {
                progress.progress = newProgress
                if (newProgress >= 100) progress.visibility = View.GONE
            }

            override fun onShowFileChooser(
                webView: WebView?,
                filePathCallback: ValueCallback<Array<Uri>>?,
                fileChooserParams: FileChooserParams?
            ): Boolean {
                uploadCallback?.onReceiveValue(null)
                uploadCallback = filePathCallback
                return try {
                    filePicker.launch(fileChooserParams?.createIntent() ?: Intent(Intent.ACTION_GET_CONTENT).apply {
                        type = "*/*"
                        addCategory(Intent.CATEGORY_OPENABLE)
                    })
                    true
                } catch (_: ActivityNotFoundException) {
                    uploadCallback = null
                    false
                }
            }
        }

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (::webView.isInitialized && webView.canGoBack()) webView.goBack() else finish()
            }
        })

        val incoming = intent?.data
        if (incoming != null) openInternal(incoming) else webView.loadUrl(homeUrl)
    }

    private fun openInternal(uri: Uri) {
        val target = when {
            uri.scheme == "https" && uri.host == "imanrevenge22-dot.github.io" &&
                uri.path.orEmpty().startsWith("/gaming-ai-studio/gta-vi-database") -> uri.toString()
            uri.scheme == "emixvi" -> {
                val path = uri.getQueryParameter("url")
                path?.takeIf { it.startsWith("/") && !it.startsWith("//") }
                    ?.let { "https://imanrevenge22-dot.github.io$it" }
            }
            else -> null
        }
        webView.loadUrl(target ?: homeUrl)
    }

    private fun offlineHtml() = """
        <!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1">
        <style>body{margin:0;background:#090a0d;color:#fff;font:16px sans-serif;display:grid;place-items:center;min-height:100vh;text-align:center}
        main{padding:32px}h1{color:#ff453a}button{background:linear-gradient(90deg,#ff3030,#ff8a24);border:0;border-radius:14px;padding:14px 26px;color:white;font-weight:bold}</style>
        </head><body><main><h1>EmiX.VI</h1><p>اتصال اینترنت برقرار نیست.</p><button onclick="location.reload()">تلاش دوباره</button></main></body></html>
    """.trimIndent()

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        intent.data?.let { openInternal(it) }
    }

    override fun onDestroy() {
        uploadCallback?.onReceiveValue(null)
        uploadCallback = null
        if (::webView.isInitialized) webView.destroy()
        super.onDestroy()
    }
}