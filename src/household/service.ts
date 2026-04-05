import { randomUUID } from "node:crypto";
import {
  loadHouseholdStoreFromDisk,
  resolveHouseholdStorePath,
  updateHouseholdStoreWithLock,
} from "./store.js";
import type {
  HouseholdMember,
  HouseholdMobileDeviceBinding,
  HouseholdNotificationRule,
  HouseholdRecord,
  HouseholdReminder,
  HouseholdShoppingItem,
  HouseholdShoppingList,
  HouseholdStore,
} from "./types.js";

type IdFactory = () => string;
type Clock = () => number;

export type HouseholdCreateInput = {
  householdId?: string;
  name: string;
  timezone?: string;
  adminMemberId?: string;
};

export type HouseholdMemberUpsertInput = {
  memberId?: string;
  householdId: string;
  displayName: string;
  role: HouseholdMember["role"];
  status?: HouseholdMember["status"];
  timezone?: string;
};

export type HouseholdReminderUpsertInput = {
  reminderId?: string;
  householdId: string;
  title: string;
  message: string;
  source: HouseholdReminder["source"];
  status?: HouseholdReminder["status"];
  remindAt: number;
  startsAt?: number;
  memberIds: string[];
  ruleId?: string;
};

export type HouseholdShoppingListUpsertInput = {
  listId?: string;
  householdId: string;
  name: string;
  items?: HouseholdShoppingList["items"];
};

export type HouseholdShoppingItemUpsertInput = {
  itemId?: string;
  householdId: string;
  listId: string;
  label: string;
  status?: HouseholdShoppingItem["status"];
  notes?: string;
  assigneeMemberId?: string;
};

export type HouseholdNotificationRuleUpsertInput = {
  ruleId?: string;
  householdId: string;
  name: string;
  enabled?: boolean;
  trigger: HouseholdNotificationRule["trigger"];
  delivery?: HouseholdNotificationRule["delivery"];
  template: string;
  memberIds: string[];
};

export type HouseholdMobileDeviceBindingUpsertInput = {
  deviceId?: string;
  householdId: string;
  memberId: string;
  platform: HouseholdMobileDeviceBinding["platform"];
  pushToken?: string;
  lastSeenAt?: number;
};

function trimRequired(value: string, field: string): string {
  const trimmed = value.trim();
  if (!trimmed) {
    throw new Error(`${field} is required`);
  }
  return trimmed;
}

function assertFiniteTimestamp(value: number, field: string): number {
  if (!Number.isFinite(value)) {
    throw new Error(`${field} must be a finite timestamp`);
  }
  return value;
}

function assertHouseholdExists(store: HouseholdStore, householdId: string): HouseholdRecord {
  const household = store.households[householdId];
  if (!household) {
    throw new Error(`unknown household: ${householdId}`);
  }
  return household;
}

function assertMemberBelongsToHousehold(
  store: HouseholdStore,
  householdId: string,
  memberId: string,
): HouseholdMember {
  const member = store.members[memberId];
  if (!member) {
    throw new Error(`unknown member: ${memberId}`);
  }
  if (member.householdId !== householdId) {
    throw new Error(`member ${memberId} does not belong to household ${householdId}`);
  }
  return member;
}

function assertMemberIdsBelongToHousehold(
  store: HouseholdStore,
  householdId: string,
  memberIds: string[],
): string[] {
  const deduped = [...new Set(memberIds.map((entry) => trimRequired(entry, "memberId")))];
  for (const memberId of deduped) {
    assertMemberBelongsToHousehold(store, householdId, memberId);
  }
  return deduped;
}

function assertShoppingListBelongsToHousehold(
  store: HouseholdStore,
  householdId: string,
  listId: string,
): HouseholdShoppingList {
  const shoppingList = store.shoppingLists[listId];
  if (!shoppingList) {
    throw new Error(`unknown shopping list: ${listId}`);
  }
  if (shoppingList.householdId !== householdId) {
    throw new Error(`shopping list ${listId} does not belong to household ${householdId}`);
  }
  return shoppingList;
}

function sortByCreatedAt<T>(
  entries: T[],
  opts: {
    getCreatedAt: (entry: T) => number;
    getId: (entry: T) => string;
  },
): T[] {
  return [...entries].sort((left, right) => {
    const createdDiff = opts.getCreatedAt(left) - opts.getCreatedAt(right);
    if (createdDiff !== 0) {
      return createdDiff;
    }
    return opts.getId(left).localeCompare(opts.getId(right));
  });
}

export class HouseholdService {
  private readonly storePath: string;
  private readonly now: Clock;
  private readonly createId: IdFactory;

  constructor(opts?: {
    storePath?: string;
    now?: Clock;
    createId?: IdFactory;
  }) {
    this.storePath = opts?.storePath ?? resolveHouseholdStorePath();
    this.now = opts?.now ?? (() => Date.now());
    this.createId = opts?.createId ?? (() => randomUUID());
  }

  loadStore(): HouseholdStore {
    return loadHouseholdStoreFromDisk(this.storePath);
  }

  listHouseholds(): HouseholdRecord[] {
    return sortByCreatedAt(Object.values(this.loadStore().households), {
      getCreatedAt: (entry) => entry.createdAt,
      getId: (entry) => entry.householdId,
    });
  }

  getHousehold(householdId: string): HouseholdRecord | null {
    const trimmedHouseholdId = trimRequired(householdId, "householdId");
    return this.loadStore().households[trimmedHouseholdId] ?? null;
  }

  getActiveHousehold(): HouseholdRecord | null {
    const store = this.loadStore();
    const activeHouseholdId = store.meta.activeHouseholdId;
    if (!activeHouseholdId) {
      return null;
    }
    return store.households[activeHouseholdId] ?? null;
  }

  listMembers(householdId: string): HouseholdMember[] {
    const trimmedHouseholdId = trimRequired(householdId, "householdId");
    return sortByCreatedAt(
      Object.values(this.loadStore().members).filter(
        (member) => member.householdId === trimmedHouseholdId,
      ),
      {
        getCreatedAt: (entry) => entry.createdAt,
        getId: (entry) => entry.memberId,
      },
    );
  }

  listReminders(householdId: string): HouseholdReminder[] {
    const trimmedHouseholdId = trimRequired(householdId, "householdId");
    return sortByCreatedAt(
      Object.values(this.loadStore().reminders).filter(
        (reminder) => reminder.householdId === trimmedHouseholdId,
      ),
      {
        getCreatedAt: (entry) => entry.createdAt,
        getId: (entry) => entry.reminderId,
      },
    );
  }

  listShoppingLists(householdId: string): HouseholdShoppingList[] {
    const trimmedHouseholdId = trimRequired(householdId, "householdId");
    return sortByCreatedAt(
      Object.values(this.loadStore().shoppingLists).filter(
        (shoppingList) => shoppingList.householdId === trimmedHouseholdId,
      ),
      {
        getCreatedAt: (entry) => entry.createdAt,
        getId: (entry) => entry.listId,
      },
    );
  }

  listShoppingItems(householdId: string, listId: string): HouseholdShoppingItem[] {
    const trimmedHouseholdId = trimRequired(householdId, "householdId");
    const trimmedListId = trimRequired(listId, "listId");
    const store = this.loadStore();
    const shoppingList = assertShoppingListBelongsToHousehold(store, trimmedHouseholdId, trimmedListId);
    return sortByCreatedAt(Object.values(shoppingList.items), {
      getCreatedAt: (entry) => entry.createdAt,
      getId: (entry) => entry.itemId,
    });
  }

  listNotificationRules(householdId: string): HouseholdNotificationRule[] {
    const trimmedHouseholdId = trimRequired(householdId, "householdId");
    return sortByCreatedAt(
      Object.values(this.loadStore().notificationRules).filter(
        (rule) => rule.householdId === trimmedHouseholdId,
      ),
      {
        getCreatedAt: (entry) => entry.createdAt,
        getId: (entry) => entry.ruleId,
      },
    );
  }

  listMobileDeviceBindings(householdId: string): HouseholdMobileDeviceBinding[] {
    const trimmedHouseholdId = trimRequired(householdId, "householdId");
    return sortByCreatedAt(
      Object.values(this.loadStore().mobileDeviceBindings).filter(
        (binding) => binding.householdId === trimmedHouseholdId,
      ),
      {
        getCreatedAt: (entry) => entry.createdAt,
        getId: (entry) => entry.deviceId,
      },
    );
  }

  async setActiveHousehold(householdId: string): Promise<HouseholdRecord> {
    const trimmedHouseholdId = trimRequired(householdId, "householdId");
    let activeHousehold!: HouseholdRecord;
    await updateHouseholdStoreWithLock({
      storePath: this.storePath,
      updater: (store) => {
        activeHousehold = assertHouseholdExists(store, trimmedHouseholdId);
        store.meta.activeHouseholdId = trimmedHouseholdId;
      },
    });
    return activeHousehold;
  }

  async createHousehold(input: HouseholdCreateInput): Promise<HouseholdRecord> {
    const householdId = trimRequired(input.householdId ?? this.createId(), "householdId");
    const name = trimRequired(input.name, "name");
    const timezone = input.timezone?.trim() || undefined;
    const adminMemberId = input.adminMemberId?.trim() || undefined;
    const now = this.now();

    let created!: HouseholdRecord;
    await updateHouseholdStoreWithLock({
      storePath: this.storePath,
      updater: (store) => {
        if (store.households[householdId]) {
          throw new Error(`household already exists: ${householdId}`);
        }
        created = {
          householdId,
          name,
          createdAt: now,
          updatedAt: now,
          ...(timezone ? { timezone } : {}),
          ...(adminMemberId ? { adminMemberId } : {}),
        };
        store.households[householdId] = created;
        if (!store.meta.activeHouseholdId) {
          store.meta.activeHouseholdId = householdId;
        }
      },
    });
    return created;
  }

  async upsertMember(input: HouseholdMemberUpsertInput): Promise<HouseholdMember> {
    const memberId = trimRequired(input.memberId ?? this.createId(), "memberId");
    const householdId = trimRequired(input.householdId, "householdId");
    const displayName = trimRequired(input.displayName, "displayName");
    const timezone = input.timezone?.trim() || undefined;
    const status = input.status ?? "active";
    const now = this.now();

    let next!: HouseholdMember;
    await updateHouseholdStoreWithLock({
      storePath: this.storePath,
      updater: (store) => {
        const household = assertHouseholdExists(store, householdId);
        const previous = store.members[memberId];
        if (previous && previous.householdId !== householdId) {
          throw new Error(`member ${memberId} already belongs to household ${previous.householdId}`);
        }
        next = {
          memberId,
          householdId,
          displayName,
          role: input.role,
          status,
          createdAt: previous?.createdAt ?? now,
          updatedAt: now,
          ...(timezone ? { timezone } : {}),
        };
        store.members[memberId] = next;
        if (!household.adminMemberId && next.role === "adult") {
          household.adminMemberId = memberId;
          household.updatedAt = now;
        }
      },
    });
    return next;
  }

  async upsertReminder(input: HouseholdReminderUpsertInput): Promise<HouseholdReminder> {
    const reminderId = trimRequired(input.reminderId ?? this.createId(), "reminderId");
    const householdId = trimRequired(input.householdId, "householdId");
    const title = trimRequired(input.title, "title");
    const message = trimRequired(input.message, "message");
    const remindAt = assertFiniteTimestamp(input.remindAt, "remindAt");
    const startsAt =
      input.startsAt === undefined ? undefined : assertFiniteTimestamp(input.startsAt, "startsAt");
    const memberIds = [...new Set(input.memberIds)];
    const status = input.status ?? "active";
    const ruleId = input.ruleId?.trim() || undefined;
    const now = this.now();

    let next!: HouseholdReminder;
    await updateHouseholdStoreWithLock({
      storePath: this.storePath,
      updater: (store) => {
        assertHouseholdExists(store, householdId);
        const previous = store.reminders[reminderId];
        if (previous && previous.householdId !== householdId) {
          throw new Error(
            `reminder ${reminderId} already belongs to household ${previous.householdId}`,
          );
        }
        const validatedMemberIds = assertMemberIdsBelongToHousehold(store, householdId, memberIds);
        next = {
          reminderId,
          householdId,
          title,
          message,
          source: input.source,
          status,
          createdAt: previous?.createdAt ?? now,
          updatedAt: now,
          remindAt,
          memberIds: validatedMemberIds,
          ...(startsAt === undefined ? {} : { startsAt }),
          ...(ruleId ? { ruleId } : {}),
        };
        store.reminders[reminderId] = next;
      },
    });
    return next;
  }

  async upsertShoppingList(input: HouseholdShoppingListUpsertInput): Promise<HouseholdShoppingList> {
    const listId = trimRequired(input.listId ?? this.createId(), "listId");
    const householdId = trimRequired(input.householdId, "householdId");
    const name = trimRequired(input.name, "name");
    const now = this.now();

    let next!: HouseholdShoppingList;
    await updateHouseholdStoreWithLock({
      storePath: this.storePath,
      updater: (store) => {
        assertHouseholdExists(store, householdId);
        const previous = store.shoppingLists[listId];
        if (previous && previous.householdId !== householdId) {
          throw new Error(
            `shopping list ${listId} already belongs to household ${previous.householdId}`,
          );
        }
        next = {
          listId,
          householdId,
          name,
          createdAt: previous?.createdAt ?? now,
          updatedAt: now,
          items: input.items ?? previous?.items ?? {},
        };
        store.shoppingLists[listId] = next;
      },
    });
    return next;
  }

  async upsertShoppingItem(input: HouseholdShoppingItemUpsertInput): Promise<HouseholdShoppingItem> {
    const itemId = trimRequired(input.itemId ?? this.createId(), "itemId");
    const householdId = trimRequired(input.householdId, "householdId");
    const listId = trimRequired(input.listId, "listId");
    const label = trimRequired(input.label, "label");
    const notes = input.notes?.trim() || undefined;
    const assigneeMemberId = input.assigneeMemberId?.trim() || undefined;
    const status = input.status ?? "open";
    const now = this.now();

    let next!: HouseholdShoppingItem;
    await updateHouseholdStoreWithLock({
      storePath: this.storePath,
      updater: (store) => {
        assertHouseholdExists(store, householdId);
        const shoppingList = assertShoppingListBelongsToHousehold(store, householdId, listId);
        const previous = shoppingList.items[itemId];
        if (assigneeMemberId) {
          assertMemberBelongsToHousehold(store, householdId, assigneeMemberId);
        }
        next = {
          itemId,
          label,
          status,
          createdAt: previous?.createdAt ?? now,
          updatedAt: now,
          ...(notes ? { notes } : {}),
          ...(assigneeMemberId ? { assigneeMemberId } : {}),
        };
        shoppingList.items[itemId] = next;
        shoppingList.updatedAt = now;
      },
    });
    return next;
  }

  async upsertNotificationRule(
    input: HouseholdNotificationRuleUpsertInput,
  ): Promise<HouseholdNotificationRule> {
    const ruleId = trimRequired(input.ruleId ?? this.createId(), "ruleId");
    const householdId = trimRequired(input.householdId, "householdId");
    const name = trimRequired(input.name, "name");
    const template = trimRequired(input.template, "template");
    const memberIds = [...new Set(input.memberIds)];
    const enabled = input.enabled ?? true;
    const delivery = input.delivery ?? "push";
    const now = this.now();

    let next!: HouseholdNotificationRule;
    await updateHouseholdStoreWithLock({
      storePath: this.storePath,
      updater: (store) => {
        assertHouseholdExists(store, householdId);
        const previous = store.notificationRules[ruleId];
        if (previous && previous.householdId !== householdId) {
          throw new Error(
            `notification rule ${ruleId} already belongs to household ${previous.householdId}`,
          );
        }
        const validatedMemberIds = assertMemberIdsBelongToHousehold(store, householdId, memberIds);
        next = {
          ruleId,
          householdId,
          name,
          enabled,
          trigger: input.trigger,
          delivery,
          template,
          createdAt: previous?.createdAt ?? now,
          updatedAt: now,
          memberIds: validatedMemberIds,
        };
        store.notificationRules[ruleId] = next;
      },
    });
    return next;
  }

  async upsertMobileDeviceBinding(
    input: HouseholdMobileDeviceBindingUpsertInput,
  ): Promise<HouseholdMobileDeviceBinding> {
    const deviceId = trimRequired(input.deviceId ?? this.createId(), "deviceId");
    const householdId = trimRequired(input.householdId, "householdId");
    const memberId = trimRequired(input.memberId, "memberId");
    const pushToken = input.pushToken?.trim() || undefined;
    const lastSeenAt =
      input.lastSeenAt === undefined ? undefined : assertFiniteTimestamp(input.lastSeenAt, "lastSeenAt");
    const now = this.now();

    let next!: HouseholdMobileDeviceBinding;
    await updateHouseholdStoreWithLock({
      storePath: this.storePath,
      updater: (store) => {
        assertHouseholdExists(store, householdId);
        assertMemberBelongsToHousehold(store, householdId, memberId);
        const previous = store.mobileDeviceBindings[deviceId];
        if (previous && previous.householdId !== householdId) {
          throw new Error(
            `mobile device binding ${deviceId} already belongs to household ${previous.householdId}`,
          );
        }
        next = {
          deviceId,
          householdId,
          memberId,
          platform: input.platform,
          createdAt: previous?.createdAt ?? now,
          updatedAt: now,
          ...(pushToken ? { pushToken } : {}),
          ...(lastSeenAt === undefined ? {} : { lastSeenAt }),
        };
        store.mobileDeviceBindings[deviceId] = next;
      },
    });
    return next;
  }
}
