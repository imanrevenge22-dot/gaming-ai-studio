package com.emixvi.app

import android.animation.AnimatorSet
import android.animation.ObjectAnimator
import android.annotation.SuppressLint
import android.content.ActivityNotFoundException
import android.content.Intent
import android.graphics.Bitmap
import android.net.Uri
import android.os.Bundle
import android.view.View
import android.view.animation.AccelerateDecelerateInterpolator
import android.webkit.*
import android.widget.ProgressBar
import android.widget.TextView
import androidx.activity.OnBackPressedCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.activity.ComponentActivity
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen

class MainActivity : ComponentActivity() {
    private lateinit var webView: WebView
    private lateinit var progress: ProgressBar
    private lateinit var splashOverlay: View
    private lateinit var splashLogo: TextView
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

        webView = findViewById(R.id.webView)
        progress = findViewById(R.id.progressBar)
        splashOverlay = findViewById(R.id.splashOverlay)
        splashLogo = findViewById(R.id.splashLogo)
        animateWelcome()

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
                hideWelcome()
                super.onPageFinished(view, url)
            }

            override fun onReceivedError(view: WebView?, request: WebResourceRequest?, error: WebResourceError?) {
                if (request?.isForMainFrame == true) {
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

    private fun animateWelcome() {
        splashLogo.alpha = 0f
        splashLogo.scaleX = 0.78f
        splashLogo.scaleY = 0.78f
        val fade = ObjectAnimator.ofFloat(splashLogo, View.ALPHA, 0f, 1f)
        val growX = ObjectAnimator.ofFloat(splashLogo, View.SCALE_X, 0.78f, 1f)
        val growY = ObjectAnimator.ofFloat(splashLogo, View.SCALE_Y, 0.78f, 1f)
        AnimatorSet().apply {
            playTogether(fade, growX, growY)
            duration = 850
            interpolator = AccelerateDecelerateInterpolator()
            start()
        }
    }

    private fun hideWelcome() {
        if (splashOverlay.visibility != View.VISIBLE) return
        splashOverlay.animate().alpha(0f).setDuration(420).withEndAction {
            splashOverlay.visibility = View.GONE
        }.start()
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
        <style>
        *{box-sizing:border-box}body{margin:0;background:radial-gradient(circle at 50% 35%,#251039,#090a0d 68%);color:#fff;font:16px sans-serif;display:grid;place-items:center;min-height:100vh;text-align:center}
        main{padding:32px}.crown{font-size:48px;color:#ff45d4;text-shadow:0 0 22px #a020f0}h1{margin:0;font-size:54px;line-height:1.05;font-weight:900;letter-spacing:-3px;color:#fff;text-shadow:0 0 18px #ff45d4}h1 span{display:block;color:#ff45d4;letter-spacing:5px}p{color:#d8cce4;margin:26px 0}
        .spin{width:38px;height:38px;margin:0 auto 24px;border:3px solid #ffffff25;border-top-color:#ff45d4;border-right-color:#9c4dff;border-radius:50%;animation:turn .8s linear infinite;box-shadow:0 0 18px #ff45d455}
        button{background:linear-gradient(90deg,#a020f0,#ff3caa);border:0;border-radius:14px;padding:14px 26px;color:white;font-weight:bold}@keyframes turn{to{transform:rotate(360deg)}}</style>
        </head><body><main><div class="crown">♛</div><h1>EM<span>VI</span></h1><p>اتصال اینترنت برقرار نیست.</p><div class="spin" aria-label="در حال تلاش برای اتصال"></div><button onclick="location.reload()">تلاش دوباره</button></main></body></html>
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