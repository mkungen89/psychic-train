package ai.openclaw.app.push

import kotlinx.coroutines.flow.MutableSharedFlow
import kotlinx.coroutines.flow.SharedFlow
import kotlinx.coroutines.flow.asSharedFlow

/**
 * In-process bus for data-only FCM push messages.
 *
 * NodeRuntime collects from [inboundPushes] and forwards payloads to the
 * active gateway session, enabling the gateway to trigger agent actions or
 * household notifications from a silent push.
 */
object FcmInboundBus {
  private val _inboundPushes = MutableSharedFlow<String>(extraBufferCapacity = 16)
  val inboundPushes: SharedFlow<String> = _inboundPushes.asSharedFlow()

  fun onInboundPush(payload: String) {
    _inboundPushes.tryEmit(payload)
  }
}
