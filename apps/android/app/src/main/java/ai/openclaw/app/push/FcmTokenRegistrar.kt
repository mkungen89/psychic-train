package ai.openclaw.app.push

import android.content.Context
import android.util.Log
import com.google.firebase.messaging.FirebaseMessaging
import kotlinx.coroutines.tasks.await

private const val TAG = "FcmTokenRegistrar"
private const val PREF_FCM_TOKEN = "fcm_token"

object FcmTokenRegistrar {
  suspend fun storeToken(context: Context, token: String) {
    context.getSharedPreferences("openclaw_push", Context.MODE_PRIVATE)
      .edit()
      .putString(PREF_FCM_TOKEN, token)
      .apply()
    Log.d(TAG, "FCM token stored")
  }

  fun getStoredToken(context: Context): String? =
    context.getSharedPreferences("openclaw_push", Context.MODE_PRIVATE)
      .getString(PREF_FCM_TOKEN, null)

  suspend fun fetchAndStore(context: Context): String? {
    return try {
      val token = FirebaseMessaging.getInstance().token.await()
      storeToken(context, token)
      token
    } catch (e: Exception) {
      Log.w(TAG, "Failed to fetch FCM token: ${e.message}")
      null
    }
  }
}
