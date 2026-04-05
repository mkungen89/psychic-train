package ai.openclaw.app.node

import android.content.Context
import ai.openclaw.app.gateway.GatewaySession
import kotlinx.serialization.Serializable
import kotlinx.serialization.encodeToString
import kotlinx.serialization.json.Json
import kotlinx.serialization.json.JsonObject
import kotlinx.serialization.json.JsonPrimitive
import kotlinx.serialization.json.buildJsonArray
import kotlinx.serialization.json.buildJsonObject
import kotlinx.serialization.json.int
import kotlinx.serialization.json.jsonObject
import kotlinx.serialization.json.jsonPrimitive
import java.io.File
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.UUID

private const val REMINDERS_FILE = "openclaw_reminders.json"
private const val DEFAULT_LIST_LIMIT = 50

@Serializable
internal data class ReminderRecord(
  val identifier: String,
  val title: String,
  val dueISO: String? = null,
  val notes: String? = null,
  val completed: Boolean = false,
  val listName: String = "Reminders",
  val createdAtMs: Long,
)

@Serializable
internal data class RemindersStore(
  val version: Int = 1,
  val reminders: List<ReminderRecord> = emptyList(),
)

class RemindersHandler(private val appContext: Context) {
  private val json = Json { ignoreUnknownKeys = true }
  private val file: File get() = File(appContext.filesDir, REMINDERS_FILE)

  private fun load(): RemindersStore {
    return try {
      json.decodeFromString(file.readText())
    } catch (_: Exception) {
      RemindersStore()
    }
  }

  private fun save(store: RemindersStore) {
    file.writeText(json.encodeToString(store))
  }

  fun handleRemindersList(paramsJson: String?): GatewaySession.InvokeResult {
    val params = parseListParams(paramsJson)
    val store = load()

    val statusFilter = params["status"]?.trim()?.lowercase() ?: "incomplete"
    val limit = params["limit"]?.toIntOrNull()?.coerceIn(1, 500) ?: DEFAULT_LIST_LIMIT

    val filtered = store.reminders.filter { r ->
      when (statusFilter) {
        "completed" -> r.completed
        "all" -> true
        else -> !r.completed
      }
    }.takeLast(limit)

    val array = buildJsonArray {
      filtered.forEach { r ->
        add(buildJsonObject {
          put("identifier", JsonPrimitive(r.identifier))
          put("title", JsonPrimitive(r.title))
          if (r.dueISO != null) put("dueISO", JsonPrimitive(r.dueISO))
          put("completed", JsonPrimitive(r.completed))
          put("listName", JsonPrimitive(r.listName))
        })
      }
    }

    return GatewaySession.InvokeResult.ok(
      buildJsonObject { put("reminders", array) }.toString()
    )
  }

  fun handleRemindersAdd(paramsJson: String?): GatewaySession.InvokeResult {
    val params = parseAddParams(paramsJson)
      ?: return GatewaySession.InvokeResult.error(
        code = "REMINDERS_INVALID",
        message = "REMINDERS_INVALID: title required",
      )

    val title = params.title.trim()
    if (title.isEmpty()) {
      return GatewaySession.InvokeResult.error(
        code = "REMINDERS_INVALID",
        message = "REMINDERS_INVALID: title required",
      )
    }

    val dueISO = params.dueISO?.trim()?.ifEmpty { null }
    if (dueISO != null && !isValidIso8601(dueISO)) {
      return GatewaySession.InvokeResult.error(
        code = "REMINDERS_INVALID",
        message = "REMINDERS_INVALID: dueISO must be ISO-8601",
      )
    }

    val record = ReminderRecord(
      identifier = UUID.randomUUID().toString(),
      title = title,
      dueISO = dueISO,
      notes = params.notes?.trim()?.ifEmpty { null },
      listName = params.listName?.trim()?.ifEmpty { null } ?: "Reminders",
      createdAtMs = System.currentTimeMillis(),
    )

    val store = load()
    save(store.copy(reminders = store.reminders + record))

    val payload = buildJsonObject {
      put("reminder", buildJsonObject {
        put("identifier", JsonPrimitive(record.identifier))
        put("title", JsonPrimitive(record.title))
        if (record.dueISO != null) put("dueISO", JsonPrimitive(record.dueISO))
        put("completed", JsonPrimitive(record.completed))
        put("listName", JsonPrimitive(record.listName))
      })
    }

    return GatewaySession.InvokeResult.ok(payload.toString())
  }

  // Expose the live reminders list for the UI layer.
  fun listIncomplete(): List<ReminderRecord> =
    load().reminders.filter { !it.completed }

  private data class ListParams(val status: String?, val limit: String?)

  private fun parseListParams(paramsJson: String?): Map<String, String> {
    if (paramsJson.isNullOrBlank()) return emptyMap()
    return try {
      val obj = json.parseToJsonElement(paramsJson).jsonObject
      buildMap {
        obj["status"]?.jsonPrimitive?.content?.let { put("status", it) }
        obj["limit"]?.jsonPrimitive?.content?.let { put("limit", it) }
      }
    } catch (_: Exception) {
      emptyMap()
    }
  }

  private data class AddParams(
    val title: String,
    val dueISO: String?,
    val notes: String?,
    val listName: String?,
  )

  private fun parseAddParams(paramsJson: String?): AddParams? {
    if (paramsJson.isNullOrBlank()) return null
    return try {
      val obj = json.parseToJsonElement(paramsJson).jsonObject
      val title = obj["title"]?.jsonPrimitive?.content ?: return null
      AddParams(
        title = title,
        dueISO = obj["dueISO"]?.jsonPrimitive?.content,
        notes = obj["notes"]?.jsonPrimitive?.content,
        listName = obj["listName"]?.jsonPrimitive?.content
          ?: obj["listId"]?.jsonPrimitive?.content,
      )
    } catch (_: Exception) {
      null
    }
  }

  private fun isValidIso8601(value: String): Boolean {
    return try {
      val fmt = SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ssXXX", Locale.US)
      fmt.isLenient = false
      fmt.parse(value) != null
    } catch (_: Exception) {
      // Also accept date-only ISO format
      try {
        val fmt = SimpleDateFormat("yyyy-MM-dd", Locale.US)
        fmt.isLenient = false
        fmt.parse(value) != null
      } catch (_: Exception) {
        false
      }
    }
  }
}
