import fs from "node:fs";
import path from "node:path";
import { resolveStateDir } from "../config/paths.js";
import { withFileLock } from "../infra/file-lock.js";
import { loadJsonFile, saveJsonFile } from "../infra/json-file.js";
import {
  HOUSEHOLD_STORE_VERSION,
  type HouseholdMember,
  type HouseholdMobileDeviceBinding,
  type HouseholdNotificationRule,
  type HouseholdRecord,
  type HouseholdReminder,
  type HouseholdShoppingItem,
  type HouseholdShoppingList,
  type HouseholdStore,
} from "./types.js";

const HOUSEHOLD_STORE_LOCK_OPTIONS = {
  retries: {
    retries: 8,
    factor: 1.6,
    minTimeout: 20,
    maxTimeout: 1_500,
    randomize: true,
  },
  stale: 30_000,
} as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === "object" && !Array.isArray(value);
}

function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function isOptionalFiniteNumber(value: unknown): value is number | undefined {
  return value === undefined || isFiniteNumber(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}

function isOptionalString(value: unknown): value is string | undefined {
  return value === undefined || typeof value === "string";
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((entry) => typeof entry === "string");
}

function isHouseholdRecord(value: unknown): value is HouseholdRecord {
  return (
    isRecord(value) &&
    isNonEmptyString(value.householdId) &&
    isNonEmptyString(value.name) &&
    isFiniteNumber(value.createdAt) &&
    isFiniteNumber(value.updatedAt) &&
    isOptionalString(value.timezone) &&
    isOptionalString(value.adminMemberId)
  );
}

function isHouseholdMember(value: unknown): value is HouseholdMember {
  return (
    isRecord(value) &&
    isNonEmptyString(value.memberId) &&
    isNonEmptyString(value.householdId) &&
    isNonEmptyString(value.displayName) &&
    (value.role === "adult" || value.role === "child") &&
    (value.status === "active" || value.status === "paused") &&
    isFiniteNumber(value.createdAt) &&
    isFiniteNumber(value.updatedAt) &&
    isOptionalString(value.timezone)
  );
}

function isHouseholdReminder(value: unknown): value is HouseholdReminder {
  return (
    isRecord(value) &&
    isNonEmptyString(value.reminderId) &&
    isNonEmptyString(value.householdId) &&
    isNonEmptyString(value.title) &&
    isNonEmptyString(value.message) &&
    (value.source === "automation" || value.source === "calendar" || value.source === "manual") &&
    (value.status === "active" || value.status === "cancelled" || value.status === "sent") &&
    isFiniteNumber(value.createdAt) &&
    isFiniteNumber(value.updatedAt) &&
    isFiniteNumber(value.remindAt) &&
    isOptionalFiniteNumber(value.startsAt) &&
    isStringArray(value.memberIds) &&
    isOptionalString(value.ruleId)
  );
}

function isHouseholdShoppingItem(value: unknown): value is HouseholdShoppingItem {
  return (
    isRecord(value) &&
    isNonEmptyString(value.itemId) &&
    isNonEmptyString(value.label) &&
    (value.status === "done" || value.status === "open") &&
    isFiniteNumber(value.createdAt) &&
    isFiniteNumber(value.updatedAt) &&
    isOptionalString(value.notes) &&
    isOptionalString(value.assigneeMemberId)
  );
}

function isHouseholdShoppingList(value: unknown): value is HouseholdShoppingList {
  if (
    !isRecord(value) ||
    !isNonEmptyString(value.listId) ||
    !isNonEmptyString(value.householdId) ||
    !isNonEmptyString(value.name) ||
    !isFiniteNumber(value.createdAt) ||
    !isFiniteNumber(value.updatedAt) ||
    !isRecord(value.items)
  ) {
    return false;
  }
  return Object.values(value.items).every((entry) => isHouseholdShoppingItem(entry));
}

function isHouseholdNotificationRule(value: unknown): value is HouseholdNotificationRule {
  return (
    isRecord(value) &&
    isNonEmptyString(value.ruleId) &&
    isNonEmptyString(value.householdId) &&
    isNonEmptyString(value.name) &&
    typeof value.enabled === "boolean" &&
    (value.trigger === "calendar_event" || value.trigger === "manual" || value.trigger === "schedule") &&
    value.delivery === "push" &&
    isNonEmptyString(value.template) &&
    isFiniteNumber(value.createdAt) &&
    isFiniteNumber(value.updatedAt) &&
    isStringArray(value.memberIds)
  );
}

function isHouseholdMobileDeviceBinding(value: unknown): value is HouseholdMobileDeviceBinding {
  return (
    isRecord(value) &&
    isNonEmptyString(value.deviceId) &&
    isNonEmptyString(value.householdId) &&
    isNonEmptyString(value.memberId) &&
    (value.platform === "android" || value.platform === "ios") &&
    isFiniteNumber(value.createdAt) &&
    isFiniteNumber(value.updatedAt) &&
    isOptionalString(value.pushToken) &&
    isOptionalFiniteNumber(value.lastSeenAt)
  );
}

function sanitizeRecordMap<T>(
  value: unknown,
  predicate: (entry: unknown) => entry is T,
): Record<string, T> {
  if (!isRecord(value)) {
    return {};
  }
  const out: Record<string, T> = {};
  for (const [key, entry] of Object.entries(value)) {
    if (predicate(entry)) {
      out[key] = entry;
    }
  }
  return out;
}

function sanitizeHouseholdStorePayload(raw: Record<string, unknown>): HouseholdStore {
  const meta = isRecord(raw.meta)
    ? {
        activeHouseholdId: isNonEmptyString(raw.meta.activeHouseholdId)
          ? raw.meta.activeHouseholdId
          : undefined,
        migratedAt: isFiniteNumber(raw.meta.migratedAt) ? raw.meta.migratedAt : undefined,
      }
    : {};

  return {
    version: HOUSEHOLD_STORE_VERSION,
    meta,
    households: sanitizeRecordMap(raw.households, isHouseholdRecord),
    members: sanitizeRecordMap(raw.members, isHouseholdMember),
    reminders: sanitizeRecordMap(raw.reminders, isHouseholdReminder),
    shoppingLists: sanitizeRecordMap(raw.shoppingLists, isHouseholdShoppingList),
    notificationRules: sanitizeRecordMap(raw.notificationRules, isHouseholdNotificationRule),
    mobileDeviceBindings: sanitizeRecordMap(
      raw.mobileDeviceBindings,
      isHouseholdMobileDeviceBinding,
    ),
  };
}

export function createEmptyHouseholdStore(): HouseholdStore {
  return {
    version: HOUSEHOLD_STORE_VERSION,
    meta: {},
    households: {},
    members: {},
    reminders: {},
    shoppingLists: {},
    notificationRules: {},
    mobileDeviceBindings: {},
  };
}

export function migrateHouseholdStore(
  raw: unknown,
  now: number = Date.now(),
): {
  store: HouseholdStore;
  migrated: boolean;
} {
  if (!isRecord(raw)) {
    return { store: createEmptyHouseholdStore(), migrated: false };
  }

  if (raw.version === HOUSEHOLD_STORE_VERSION) {
    return {
      store: sanitizeHouseholdStorePayload(raw),
      migrated: false,
    };
  }

  // Accept versionless legacy payloads when the shape is otherwise compatible so
  // we do not wipe household state during early schema evolution.
  if (raw.version === undefined) {
    const migratedStore = sanitizeHouseholdStorePayload(raw);
    migratedStore.meta.migratedAt = now;
    return {
      store: migratedStore,
      migrated: true,
    };
  }

  return {
    store: createEmptyHouseholdStore(),
    migrated: false,
  };
}

export function sanitizeHouseholdStore(raw: unknown): HouseholdStore {
  const { store } = migrateHouseholdStore(raw);
  if (!isRecord(raw)) {
    return createEmptyHouseholdStore();
  }
  return store;
}

export function resolveHouseholdStorePath(env: NodeJS.ProcessEnv = process.env): string {
  return path.join(resolveStateDir(env), "household", "store.json");
}

export function resolveHouseholdBackupDir(env: NodeJS.ProcessEnv = process.env): string {
  return path.join(resolveStateDir(env), "household", "backups");
}

export function ensureHouseholdStoreFile(pathname: string = resolveHouseholdStorePath()): void {
  if (fs.existsSync(pathname)) {
    return;
  }
  saveJsonFile(pathname, createEmptyHouseholdStore());
}

function sanitizeSnapshotReason(reason: string): string {
  const trimmed = reason.trim().toLowerCase();
  if (!trimmed) {
    return "manual";
  }
  return trimmed.replace(/[^a-z0-9._-]+/g, "-").replace(/^-+|-+$/g, "") || "manual";
}

export function loadHouseholdStoreFromDisk(
  pathname: string = resolveHouseholdStorePath(),
): HouseholdStore {
  return sanitizeHouseholdStore(loadJsonFile(pathname));
}

export function saveHouseholdStoreToDisk(
  store: HouseholdStore,
  pathname: string = resolveHouseholdStorePath(),
): HouseholdStore {
  const sanitized = sanitizeHouseholdStore(store);
  saveJsonFile(pathname, sanitized);
  return sanitized;
}

export function createHouseholdStoreSnapshot(params?: {
  storePath?: string;
  backupDir?: string;
  now?: () => number;
  reason?: string;
}): {
  snapshotPath: string;
  store: HouseholdStore;
} {
  const storePath = params?.storePath ?? resolveHouseholdStorePath();
  const backupDir = params?.backupDir ?? resolveHouseholdBackupDir();
  const now = params?.now ?? (() => Date.now());
  const reason = sanitizeSnapshotReason(params?.reason ?? "manual");
  const store = loadHouseholdStoreFromDisk(storePath);
  const snapshotPath = path.join(backupDir, `household-store-${now()}-${reason}.json`);
  saveJsonFile(snapshotPath, store);
  return {
    snapshotPath,
    store,
  };
}

export function restoreHouseholdStoreSnapshot(params: {
  snapshotPath: string;
  storePath?: string;
  backupCurrent?: boolean;
  backupDir?: string;
  now?: () => number;
}): HouseholdStore {
  const storePath = params.storePath ?? resolveHouseholdStorePath();
  const now = params.now ?? (() => Date.now());
  if (params.backupCurrent) {
    createHouseholdStoreSnapshot({
      storePath,
      backupDir: params.backupDir,
      now,
      reason: "pre-restore",
    });
  }
  const rawSnapshot = loadJsonFile(params.snapshotPath);
  const { store } = migrateHouseholdStore(rawSnapshot, now());
  saveJsonFile(storePath, store);
  return store;
}

export async function updateHouseholdStoreWithLock(params: {
  storePath?: string;
  updater: (store: HouseholdStore) => boolean | void | Promise<boolean | void>;
}): Promise<HouseholdStore> {
  const storePath = params.storePath ?? resolveHouseholdStorePath();
  ensureHouseholdStoreFile(storePath);
  return await withFileLock(storePath, HOUSEHOLD_STORE_LOCK_OPTIONS, async () => {
    const store = loadHouseholdStoreFromDisk(storePath);
    const shouldSave = (await params.updater(store)) !== false;
    if (shouldSave) {
      saveHouseholdStoreToDisk(store, storePath);
    }
    return store;
  });
}
