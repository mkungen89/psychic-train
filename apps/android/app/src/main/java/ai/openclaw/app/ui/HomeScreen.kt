package ai.openclaw.app.ui

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Home
import androidx.compose.material3.FloatingActionButton
import androidx.compose.material3.Icon
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.produceState
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import ai.openclaw.app.MainViewModel
import ai.openclaw.app.node.ReminderRecord

@Composable
fun HomeScreen(viewModel: MainViewModel, modifier: Modifier = Modifier) {
  val reminders by produceState<List<ReminderRecord>>(initialValue = emptyList(), viewModel) {
    value = viewModel.getIncompleteReminders()
  }

  Box(modifier = modifier.fillMaxSize()) {
    Column(
      modifier = Modifier.fillMaxSize().padding(horizontal = 18.dp, vertical = 12.dp),
      verticalArrangement = Arrangement.spacedBy(16.dp),
    ) {
      Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(8.dp),
      ) {
        Icon(Icons.Default.Home, contentDescription = null, tint = mobileAccent)
        Text(
          text = "Home",
          style = mobileTitle2,
          color = mobileText,
          fontWeight = FontWeight.Bold,
        )
      }

      if (reminders.isEmpty()) {
        Box(
          modifier = Modifier.fillMaxWidth().weight(1f),
          contentAlignment = Alignment.Center,
        ) {
          Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(8.dp),
          ) {
            Icon(
              Icons.Default.CheckCircle,
              contentDescription = null,
              tint = mobileSuccess,
            )
            Text(
              text = "No reminders",
              style = mobileBody,
              color = mobileTextSecondary,
            )
          }
        }
      } else {
        Text(
          text = "Reminders (${reminders.size})",
          style = mobileCaption1,
          color = mobileTextSecondary,
        )
        LazyColumn(verticalArrangement = Arrangement.spacedBy(8.dp)) {
          items(reminders, key = { it.identifier }) { reminder ->
            ReminderCard(reminder = reminder)
          }
        }
      }
    }

    FloatingActionButton(
      onClick = { viewModel.navigateToChat(prefill = "Add reminder: ") },
      modifier = Modifier.align(Alignment.BottomEnd).padding(18.dp),
      containerColor = mobileAccent,
      contentColor = Color.White,
      shape = RoundedCornerShape(16.dp),
    ) {
      Icon(Icons.Default.Add, contentDescription = "Add reminder")
    }
  }
}

@Composable
private fun ReminderCard(reminder: ReminderRecord, modifier: Modifier = Modifier) {
  Surface(
    modifier = modifier.fillMaxWidth(),
    shape = RoundedCornerShape(14.dp),
    color = mobileCardSurface,
    shadowElevation = 1.dp,
  ) {
    Column(
      modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp),
      verticalArrangement = Arrangement.spacedBy(2.dp),
    ) {
      Text(
        text = reminder.title,
        style = mobileBody,
        color = mobileText,
        maxLines = 2,
        overflow = TextOverflow.Ellipsis,
      )
      Row(
        horizontalArrangement = Arrangement.spacedBy(8.dp),
        verticalAlignment = Alignment.CenterVertically,
      ) {
        if (reminder.dueISO != null) {
          Text(
            text = formatReminderDue(reminder.dueISO),
            style = mobileCaption2,
            color = mobileTextSecondary,
          )
        }
        Text(
          text = reminder.listName,
          style = mobileCaption2,
          color = mobileTextTertiary,
        )
      }
    }
  }
}

private fun formatReminderDue(dueISO: String): String {
  return try {
    // Show only date portion for display
    dueISO.substringBefore('T').ifEmpty { dueISO }
  } catch (_: Exception) {
    dueISO
  }
}
