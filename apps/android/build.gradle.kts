plugins {
  id("com.android.application") version "9.1.0" apply false
  id("com.android.test") version "9.1.0" apply false
  id("org.jlleitschuh.gradle.ktlint") version "14.0.1" apply false
  id("org.jetbrains.kotlin.plugin.compose") version "2.2.21" apply false
  id("org.jetbrains.kotlin.plugin.serialization") version "2.2.21" apply false
  // FCM push support: requires google-services.json in app/. See apps/android/README-push.md.
  id("com.google.gms.google-services") version "4.4.2" apply false
}
