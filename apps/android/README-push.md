# Android FCM Push Setup

OpenClaw uses Firebase Cloud Messaging (FCM) for household push notifications (reminders, family alerts).

## Requirements

1. A Firebase project with an Android app registered for `ai.openclaw.app`
2. A `google-services.json` file from that project

## Setup

1. Go to [Firebase Console](https://console.firebase.google.com/) → your project → Project settings → Your apps
2. Download `google-services.json`
3. Place it at `apps/android/app/google-services.json`
4. Build the app — FCM is now active

## Token Registration

On first launch after setup, `FcmTokenRegistrar.fetchAndStore()` retrieves the device token.
The token is registered with the OpenClaw gateway over the node WebSocket connection so the
gateway can send push to this device.

## Message Types

| Type | Handling |
|---|---|
| Notification message | Shown as a system notification via `FcmPushService` |
| Data-only (silent) | Forwarded to the active gateway session via `FcmInboundBus` |

## Without google-services.json

The build will fail. If you do not want FCM, remove the `com.google.gms.google-services` plugin
from `apps/android/app/build.gradle.kts` and `apps/android/build.gradle.kts`, and remove the
`FcmPushService` entry from `AndroidManifest.xml`.
