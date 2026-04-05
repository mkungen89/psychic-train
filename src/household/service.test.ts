import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { HouseholdService } from "./service.js";

const tempDirs: string[] = [];

function makeTempDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "openclaw-household-service-"));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    fs.rmSync(tempDirs.pop()!, { force: true, recursive: true });
  }
});

function createService() {
  const storePath = path.join(makeTempDir(), "household", "store.json");
  let idCounter = 0;
  let nowValue = 1_000;
  return new HouseholdService({
    storePath,
    createId: () => `id-${++idCounter}`,
    now: () => nowValue++,
  });
}

describe("HouseholdService", () => {
  it("creates the first household and marks it active", async () => {
    const service = createService();
    const household = await service.createHousehold({
      name: "Eriksson",
      timezone: "Europe/Stockholm",
    });

    expect(household.householdId).toBe("id-1");
    expect(service.getActiveHousehold()?.householdId).toBe("id-1");
  });

  it("can switch the active household explicitly", async () => {
    const service = createService();
    await service.createHousehold({ name: "Home A", householdId: "home-a" });
    const homeB = await service.createHousehold({ name: "Home B", householdId: "home-b" });

    const activeHousehold = await service.setActiveHousehold(homeB.householdId);

    expect(activeHousehold.householdId).toBe("home-b");
    expect(service.getActiveHousehold()?.householdId).toBe("home-b");
  });

  it("adds the first adult member and assigns them as admin automatically", async () => {
    const service = createService();
    const household = await service.createHousehold({ name: "Home" });

    const member = await service.upsertMember({
      householdId: household.householdId,
      displayName: "Mikael",
      role: "adult",
    });

    expect(member.memberId).toBe("id-2");
    expect(service.loadStore().households[household.householdId]?.adminMemberId).toBe(member.memberId);
  });

  it("rejects members for unknown households", async () => {
    const service = createService();
    await expect(
      service.upsertMember({
        householdId: "missing",
        displayName: "Mikael",
        role: "adult",
      }),
    ).rejects.toThrow("unknown household");
  });

  it("requires reminder members to belong to the same household", async () => {
    const service = createService();
    const homeA = await service.createHousehold({ name: "Home A" });
    const homeB = await service.createHousehold({ name: "Home B" });
    await service.upsertMember({
      householdId: homeA.householdId,
      displayName: "Mikael",
      role: "adult",
      memberId: "adult-a",
    });
    await service.upsertMember({
      householdId: homeB.householdId,
      displayName: "Kid",
      role: "child",
      memberId: "child-b",
    });

    await expect(
      service.upsertReminder({
        householdId: homeA.householdId,
        title: "Gym reminder",
        message: "Glom inte gympaklader.",
        source: "calendar",
        remindAt: 5_000,
        memberIds: ["child-b"],
      }),
    ).rejects.toThrow(`does not belong to household ${homeA.householdId}`);
  });

  it("persists valid reminders and notification rules", async () => {
    const service = createService();
    const household = await service.createHousehold({ name: "Home" });
    const member = await service.upsertMember({
      householdId: household.householdId,
      displayName: "Mikael",
      role: "adult",
    });

    const reminder = await service.upsertReminder({
      householdId: household.householdId,
      title: "School day",
      message: "Glom inte gympaklader i dag.",
      source: "calendar",
      remindAt: 10_000,
      memberIds: [member.memberId],
    });

    const rule = await service.upsertNotificationRule({
      householdId: household.householdId,
      name: "School reminder",
      trigger: "calendar_event",
      template: "Skolnotis",
      memberIds: [member.memberId],
    });

    expect(service.loadStore().reminders[reminder.reminderId]?.title).toBe("School day");
    expect(service.loadStore().notificationRules[rule.ruleId]?.delivery).toBe("push");
    expect(service.listReminders(household.householdId).map((entry) => entry.reminderId)).toEqual([
      reminder.reminderId,
    ]);
    expect(
      service.listNotificationRules(household.householdId).map((entry) => entry.ruleId),
    ).toEqual([rule.ruleId]);
  });

  it("persists shopping lists and mobile device bindings", async () => {
    const service = createService();
    const household = await service.createHousehold({ name: "Home" });
    const member = await service.upsertMember({
      householdId: household.householdId,
      displayName: "Mikael",
      role: "adult",
    });

    const shopping = await service.upsertShoppingList({
      householdId: household.householdId,
      name: "Veckohandling",
      items: {
        milk: {
          itemId: "milk",
          label: "Mjolk",
          status: "open",
          createdAt: 99,
          updatedAt: 99,
        },
      },
    });

    const binding = await service.upsertMobileDeviceBinding({
      householdId: household.householdId,
      memberId: member.memberId,
      platform: "android",
      pushToken: "push-token",
    });

    expect(service.loadStore().shoppingLists[shopping.listId]?.name).toBe("Veckohandling");
    expect(service.loadStore().mobileDeviceBindings[binding.deviceId]?.pushToken).toBe("push-token");
    expect(service.listShoppingLists(household.householdId).map((entry) => entry.listId)).toEqual([
      shopping.listId,
    ]);
    expect(
      service.listMobileDeviceBindings(household.householdId).map((entry) => entry.deviceId),
    ).toEqual([binding.deviceId]);
  });

  it("lists members per household in creation order", async () => {
    const service = createService();
    const homeA = await service.createHousehold({ name: "Home A", householdId: "home-a" });
    const homeB = await service.createHousehold({ name: "Home B", householdId: "home-b" });
    await service.upsertMember({
      householdId: homeA.householdId,
      memberId: "adult-a",
      displayName: "Adult A",
      role: "adult",
    });
    await service.upsertMember({
      householdId: homeB.householdId,
      memberId: "adult-b",
      displayName: "Adult B",
      role: "adult",
    });
    await service.upsertMember({
      householdId: homeA.householdId,
      memberId: "child-a",
      displayName: "Child A",
      role: "child",
    });

    expect(service.listMembers(homeA.householdId).map((entry) => entry.memberId)).toEqual([
      "adult-a",
      "child-a",
    ]);
  });

  it("adds and updates shopping items with household-safe assignees", async () => {
    const service = createService();
    const household = await service.createHousehold({ name: "Home", householdId: "home-a" });
    const member = await service.upsertMember({
      householdId: household.householdId,
      memberId: "adult-a",
      displayName: "Mikael",
      role: "adult",
    });
    const shopping = await service.upsertShoppingList({
      householdId: household.householdId,
      listId: "groceries",
      name: "Groceries",
    });

    const createdItem = await service.upsertShoppingItem({
      householdId: household.householdId,
      listId: shopping.listId,
      itemId: "milk",
      label: "Milk",
      assigneeMemberId: member.memberId,
    });

    const updatedItem = await service.upsertShoppingItem({
      householdId: household.householdId,
      listId: shopping.listId,
      itemId: "milk",
      label: "Oat milk",
      status: "done",
      assigneeMemberId: member.memberId,
      notes: "Buy two cartons",
    });

    expect(createdItem.createdAt).toBe(updatedItem.createdAt);
    expect(updatedItem.status).toBe("done");
    expect(updatedItem.notes).toBe("Buy two cartons");
    expect(service.listShoppingItems(household.householdId, shopping.listId)).toEqual([updatedItem]);
  });

  it("rejects shopping items that target members from another household", async () => {
    const service = createService();
    const homeA = await service.createHousehold({ name: "Home A", householdId: "home-a" });
    const homeB = await service.createHousehold({ name: "Home B", householdId: "home-b" });
    await service.upsertShoppingList({
      householdId: homeA.householdId,
      listId: "groceries",
      name: "Groceries",
    });
    await service.upsertMember({
      householdId: homeB.householdId,
      memberId: "child-b",
      displayName: "Kid",
      role: "child",
    });

    await expect(
      service.upsertShoppingItem({
        householdId: homeA.householdId,
        listId: "groceries",
        label: "Bread",
        assigneeMemberId: "child-b",
      }),
    ).rejects.toThrow(`does not belong to household ${homeA.householdId}`);
  });
});
