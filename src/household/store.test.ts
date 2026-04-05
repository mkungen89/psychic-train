import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  createEmptyHouseholdStore,
  createHouseholdStoreSnapshot,
  loadHouseholdStoreFromDisk,
  migrateHouseholdStore,
  restoreHouseholdStoreSnapshot,
  resolveHouseholdBackupDir,
  resolveHouseholdStorePath,
  sanitizeHouseholdStore,
  saveHouseholdStoreToDisk,
  updateHouseholdStoreWithLock,
} from "./store.js";

const tempDirs: string[] = [];

function makeTempDir(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "openclaw-household-"));
  tempDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tempDirs.length > 0) {
    fs.rmSync(tempDirs.pop()!, { force: true, recursive: true });
  }
});

describe("household store", () => {
  it("resolves the store path inside the state dir", () => {
    const stateDir = makeTempDir();
    const storePath = resolveHouseholdStorePath({
      ...process.env,
      OPENCLAW_STATE_DIR: stateDir,
    });
    expect(storePath).toBe(path.join(stateDir, "household", "store.json"));
  });

  it("resolves the backup dir inside the state dir", () => {
    const stateDir = makeTempDir();
    const backupDir = resolveHouseholdBackupDir({
      ...process.env,
      OPENCLAW_STATE_DIR: stateDir,
    });
    expect(backupDir).toBe(path.join(stateDir, "household", "backups"));
  });

  it("returns an empty store when the file is missing", () => {
    const storePath = path.join(makeTempDir(), "household.json");
    expect(loadHouseholdStoreFromDisk(storePath)).toEqual(createEmptyHouseholdStore());
  });

  it("sanitizes invalid entries instead of exposing partial garbage", () => {
    const sanitized = sanitizeHouseholdStore({
      version: 1,
      meta: { activeHouseholdId: "home-1", migratedAt: "bad" },
      households: {
        ok: {
          householdId: "home-1",
          name: "Home",
          createdAt: 1,
          updatedAt: 2,
        },
        bad: {
          householdId: "home-2",
          createdAt: 1,
          updatedAt: 2,
        },
      },
      members: {
        invalid: {
          memberId: "mikael",
          householdId: "home-1",
          displayName: "Mikael",
          role: "owner",
          status: "active",
          createdAt: 1,
          updatedAt: 2,
        },
      },
    });

    expect(sanitized.meta.activeHouseholdId).toBe("home-1");
    expect(sanitized.meta.migratedAt).toBeUndefined();
    expect(Object.keys(sanitized.households)).toEqual(["ok"]);
    expect(sanitized.members).toEqual({});
  });

  it("migrates a versionless compatible household store without dropping data", () => {
    const migrated = migrateHouseholdStore(
      {
        meta: { activeHouseholdId: "home-1" },
        households: {
          "home-1": {
            householdId: "home-1",
            name: "Home",
            createdAt: 1,
            updatedAt: 2,
          },
        },
        members: {
          "adult-1": {
            memberId: "adult-1",
            householdId: "home-1",
            displayName: "Mikael",
            role: "adult",
            status: "active",
            createdAt: 3,
            updatedAt: 4,
          },
        },
      },
      5_000,
    );

    expect(migrated.migrated).toBe(true);
    expect(migrated.store.version).toBe(1);
    expect(migrated.store.meta.activeHouseholdId).toBe("home-1");
    expect(migrated.store.meta.migratedAt).toBe(5_000);
    expect(migrated.store.households["home-1"]?.name).toBe("Home");
    expect(migrated.store.members["adult-1"]?.displayName).toBe("Mikael");
  });

  it("round-trips a persisted household store", () => {
    const storePath = path.join(makeTempDir(), "household", "store.json");
    const store = createEmptyHouseholdStore();
    store.meta.activeHouseholdId = "home-1";
    store.households["home-1"] = {
      householdId: "home-1",
      name: "Eriksson",
      createdAt: 10,
      updatedAt: 10,
      adminMemberId: "adult-1",
      timezone: "Europe/Stockholm",
    };
    store.members["adult-1"] = {
      memberId: "adult-1",
      householdId: "home-1",
      displayName: "Mikael",
      role: "adult",
      status: "active",
      createdAt: 11,
      updatedAt: 11,
      timezone: "Europe/Stockholm",
    };
    store.reminders["r-1"] = {
      reminderId: "r-1",
      householdId: "home-1",
      title: "Gympaklader",
      message: "Glom inte gympaklader i dag.",
      source: "calendar",
      status: "active",
      createdAt: 12,
      updatedAt: 12,
      remindAt: 13,
      memberIds: ["adult-1"],
    };
    store.shoppingLists["list-1"] = {
      listId: "list-1",
      householdId: "home-1",
      name: "Veckohandling",
      createdAt: 14,
      updatedAt: 14,
      items: {
        "item-1": {
          itemId: "item-1",
          label: "Mjolk",
          status: "open",
          createdAt: 15,
          updatedAt: 15,
        },
      },
    };
    store.notificationRules["rule-1"] = {
      ruleId: "rule-1",
      householdId: "home-1",
      name: "Morning school reminder",
      enabled: true,
      trigger: "calendar_event",
      delivery: "push",
      template: "Glom inte dina saker i dag.",
      createdAt: 16,
      updatedAt: 16,
      memberIds: ["adult-1"],
    };
    store.mobileDeviceBindings["device-1"] = {
      deviceId: "device-1",
      householdId: "home-1",
      memberId: "adult-1",
      platform: "android",
      createdAt: 17,
      updatedAt: 17,
      pushToken: "push-token",
      lastSeenAt: 18,
    };

    saveHouseholdStoreToDisk(store, storePath);
    expect(loadHouseholdStoreFromDisk(storePath)).toEqual(store);
  });

  it("creates a household snapshot that can be restored later", () => {
    const rootDir = makeTempDir();
    const storePath = path.join(rootDir, "household", "store.json");
    const backupDir = path.join(rootDir, "household", "backups");
    const store = createEmptyHouseholdStore();
    store.meta.activeHouseholdId = "home-1";
    store.households["home-1"] = {
      householdId: "home-1",
      name: "Eriksson",
      createdAt: 10,
      updatedAt: 10,
    };
    saveHouseholdStoreToDisk(store, storePath);

    const snapshot = createHouseholdStoreSnapshot({
      storePath,
      backupDir,
      now: () => 999,
      reason: "before upgrade",
    });

    expect(snapshot.snapshotPath).toBe(
      path.join(backupDir, "household-store-999-before-upgrade.json"),
    );

    saveHouseholdStoreToDisk(createEmptyHouseholdStore(), storePath);
    const restored = restoreHouseholdStoreSnapshot({
      snapshotPath: snapshot.snapshotPath,
      storePath,
    });

    expect(restored.meta.activeHouseholdId).toBe("home-1");
    expect(loadHouseholdStoreFromDisk(storePath).households["home-1"]?.name).toBe("Eriksson");
  });

  it("backs up the current store before restoring when requested", () => {
    const rootDir = makeTempDir();
    const storePath = path.join(rootDir, "household", "store.json");
    const backupDir = path.join(rootDir, "household", "backups");

    const currentStore = createEmptyHouseholdStore();
    currentStore.households.current = {
      householdId: "current",
      name: "Current",
      createdAt: 1,
      updatedAt: 1,
    };
    saveHouseholdStoreToDisk(currentStore, storePath);

    const snapshotStore = createEmptyHouseholdStore();
    snapshotStore.households.restored = {
      householdId: "restored",
      name: "Restored",
      createdAt: 2,
      updatedAt: 2,
    };
    const snapshotPath = path.join(backupDir, "incoming.json");
    saveHouseholdStoreToDisk(snapshotStore, snapshotPath);

    const restored = restoreHouseholdStoreSnapshot({
      snapshotPath,
      storePath,
      backupCurrent: true,
      backupDir,
      now: () => 555,
    });

    expect(restored.households.restored?.name).toBe("Restored");
    expect(loadHouseholdStoreFromDisk(storePath).households.restored?.name).toBe("Restored");
    expect(
      loadHouseholdStoreFromDisk(path.join(backupDir, "household-store-555-pre-restore.json"))
        .households.current?.name,
    ).toBe("Current");
  });

  it("updates the store under a file lock and persists the change", async () => {
    const storePath = path.join(makeTempDir(), "household", "store.json");
    const updated = await updateHouseholdStoreWithLock({
      storePath,
      updater: (store) => {
        store.meta.activeHouseholdId = "home-1";
        store.households["home-1"] = {
          householdId: "home-1",
          name: "Home",
          createdAt: 1,
          updatedAt: 2,
        };
      },
    });

    expect(updated.meta.activeHouseholdId).toBe("home-1");
    expect(updated.households["home-1"]?.name).toBe("Home");
    expect(loadHouseholdStoreFromDisk(storePath).households["home-1"]?.name).toBe("Home");
  });
});
