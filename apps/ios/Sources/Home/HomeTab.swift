import EventKit
import OpenClawKit
import SwiftUI

struct HomeTab: View {
    @Environment(NodeAppModel.self) private var appModel
    @State private var reminders: [OpenClawReminderPayload] = []
    @State private var isLoading = true
    @State private var loadError: String?
    @State private var showAddSheet = false

    var body: some View {
        NavigationStack {
            Group {
                if self.isLoading {
                    ProgressView()
                        .frame(maxWidth: .infinity, maxHeight: .infinity)
                } else if let error = self.loadError {
                    ContentUnavailableView(
                        "Cannot load reminders",
                        systemImage: "exclamationmark.triangle",
                        description: Text(error))
                        .frame(maxWidth: .infinity, maxHeight: .infinity)
                } else if self.reminders.isEmpty {
                    ContentUnavailableView(
                        "No reminders",
                        systemImage: "checkmark.circle",
                        description: Text("Your upcoming reminders will appear here."))
                        .frame(maxWidth: .infinity, maxHeight: .infinity)
                } else {
                    List(self.reminders, id: \.identifier) { reminder in
                        ReminderRow(reminder: reminder)
                    }
                    .listStyle(.insetGrouped)
                }
            }
            .navigationTitle("Home")
            .toolbar {
                ToolbarItem(placement: .primaryAction) {
                    Button {
                        self.showAddSheet = true
                    } label: {
                        Image(systemName: "plus")
                    }
                }
                ToolbarItem(placement: .navigationBarTrailing) {
                    Button {
                        Task { await self.reload() }
                    } label: {
                        Image(systemName: "arrow.clockwise")
                    }
                    .disabled(self.isLoading)
                }
            }
            .sheet(isPresented: self.$showAddSheet) {
                AddReminderSheet(appModel: self.appModel) {
                    Task { await self.reload() }
                }
            }
        }
        .task { await self.reload() }
    }

    private func reload() async {
        self.isLoading = true
        self.loadError = nil
        do {
            let result = try await self.appModel.remindersService.list(
                params: OpenClawRemindersListParams(status: .incomplete, limit: 100))
            let sorted = result.reminders.sorted { lhs, rhs in
                guard let l = lhs.dueISO else { return false }
                guard let r = rhs.dueISO else { return true }
                return l < r
            }
            self.reminders = sorted
        } catch {
            self.loadError = error.localizedDescription
        }
        self.isLoading = false
    }
}

private struct ReminderRow: View {
    let reminder: OpenClawReminderPayload

    var body: some View {
        VStack(alignment: .leading, spacing: 3) {
            Text(self.reminder.title)
                .font(.body)
            HStack(spacing: 6) {
                if let due = self.reminder.dueISO {
                    Text(Self.formatDue(due))
                        .font(.caption)
                        .foregroundStyle(.secondary)
                }
                if let list = self.reminder.listName {
                    Text(list)
                        .font(.caption)
                        .foregroundStyle(.tertiary)
                }
            }
        }
        .padding(.vertical, 2)
    }

    private static func formatDue(_ iso: String) -> String {
        // Show only the date part for brevity
        String(iso.prefix(10))
    }
}

private struct AddReminderSheet: View {
    let appModel: NodeAppModel
    let onAdded: () -> Void

    @Environment(\.dismiss) private var dismiss
    @State private var title = ""
    @State private var isSaving = false
    @State private var saveError: String?

    var body: some View {
        NavigationStack {
            Form {
                Section("Reminder") {
                    TextField("Title", text: self.$title)
                }
                if let error = self.saveError {
                    Section {
                        Text(error)
                            .foregroundStyle(.red)
                            .font(.caption)
                    }
                }
            }
            .navigationTitle("New Reminder")
            .navigationBarTitleDisplayMode(.inline)
            .toolbar {
                ToolbarItem(placement: .cancellationAction) {
                    Button("Cancel") { self.dismiss() }
                }
                ToolbarItem(placement: .confirmationAction) {
                    Button("Add") {
                        Task { await self.save() }
                    }
                    .disabled(self.title.trimmingCharacters(in: .whitespaces).isEmpty || self.isSaving)
                }
            }
        }
    }

    private func save() async {
        let trimmed = self.title.trimmingCharacters(in: .whitespaces)
        guard !trimmed.isEmpty else { return }

        self.isSaving = true
        self.saveError = nil
        do {
            _ = try await self.appModel.remindersService.add(
                params: OpenClawRemindersAddParams(title: trimmed))
            self.onAdded()
            self.dismiss()
        } catch {
            self.saveError = error.localizedDescription
        }
        self.isSaving = false
    }
}
