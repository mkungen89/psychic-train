package ai.openclaw.app.push

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.util.Log
import androidx.core.app.NotificationCompat
import ai.openclaw.app.MainActivity
import ai.openclaw.app.R
import ai.openclaw.app.SecurePrefs
import ai.openclaw.app.gateway.GatewaySession
import com.google.firebase.messaging.FirebaseMessagingService
import com.google.firebase.messaging.RemoteMessage
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.launch

private const val TAG = "FcmPushService"
private const val CHANNEL_ID = "openclaw_household"
private const val CHANNEL_NAME = "Household Notifications"

/**
 * Firebase Cloud Messaging service for household push notifications.
 *
 * Handles two message types:
 * - Data messages (silent): payload delivered to the gateway WebSocket session
 * - Notification messages: displayed directly as a system notification
 *
 * Setup: add google-services.json to apps/android/app/ and register the FCM token
 * with your OpenClaw gateway by calling [FcmTokenRegistrar.registerIfNeeded].
 * See apps/android/README-push.md for full instructions.
 */
class FcmPushService : FirebaseMessagingService() {
  private val scope = CoroutineScope(SupervisorJob() + Dispatchers.IO)

  override fun onNewToken(token: String) {
    Log.d(TAG, "FCM token refreshed")
    scope.launch {
      FcmTokenRegistrar.storeToken(applicationContext, token)
      // Token registration with the gateway happens when the node connects.
      // NodeRuntime observes the stored token and registers it on the next connection.
    }
  }

  override fun onMessageReceived(message: RemoteMessage) {
    Log.d(TAG, "FCM message from ${message.from}: notification=${message.notification?.title}, data=${message.data.keys}")

    val notification = message.notification
    val data = message.data

    if (notification != null) {
      showLocalNotification(
        title = notification.title ?: "OpenClaw",
        body = notification.body ?: "",
        data = data,
      )
      return
    }

    // Data-only message: forward to the active gateway session if connected.
    val payload = data["payload"] ?: data.entries.joinToString(",") { "${it.key}=${it.value}" }
    FcmInboundBus.onInboundPush(payload)
  }

  private fun showLocalNotification(
    title: String,
    body: String,
    data: Map<String, String>,
  ) {
    val notificationManager =
      getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager

    val channel =
      NotificationChannel(CHANNEL_ID, CHANNEL_NAME, NotificationManager.IMPORTANCE_DEFAULT).apply {
        description = "OpenClaw household reminders and family notifications"
      }
    notificationManager.createNotificationChannel(channel)

    val intent =
      Intent(this, MainActivity::class.java).apply {
        flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
        data["deepLink"]?.let { putExtra("deepLink", it) }
      }
    val pendingIntent =
      PendingIntent.getActivity(
        this,
        0,
        intent,
        PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE,
      )

    val notification =
      NotificationCompat.Builder(this, CHANNEL_ID)
        .setSmallIcon(R.mipmap.ic_launcher)
        .setContentTitle(title)
        .setContentText(body)
        .setAutoCancel(true)
        .setContentIntent(pendingIntent)
        .setPriority(NotificationCompat.PRIORITY_DEFAULT)
        .build()

    notificationManager.notify(System.currentTimeMillis().toInt(), notification)
  }
}
