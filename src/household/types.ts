export const HOUSEHOLD_STORE_VERSION = 1 as const;

export type HouseholdStoreVersion = typeof HOUSEHOLD_STORE_VERSION;

export type HouseholdMemberRole = "adult" | "child";
export type HouseholdMemberStatus = "active" | "paused";
export type HouseholdReminderSource = "automation" | "calendar" | "manual";
export type HouseholdReminderStatus = "active" | "cancelled" | "sent";
export type HouseholdNotificationDelivery = "push";
export type HouseholdNotificationTrigger = "calendar_event" | "manual" | "schedule";
export type HouseholdShoppingItemStatus = "done" | "open";
export type HouseholdMobilePlatform = "android" | "ios";

export type HouseholdRecord = {
  householdId: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  timezone?: string;
  adminMemberId?: string;
};

export type HouseholdMember = {
  memberId: string;
  householdId: string;
  displayName: string;
  role: HouseholdMemberRole;
  status: HouseholdMemberStatus;
  createdAt: number;
  updatedAt: number;
  timezone?: string;
};

export type HouseholdReminder = {
  reminderId: string;
  householdId: string;
  title: string;
  message: string;
  source: HouseholdReminderSource;
  status: HouseholdReminderStatus;
  createdAt: number;
  updatedAt: number;
  remindAt: number;
  startsAt?: number;
  memberIds: string[];
  ruleId?: string;
};

export type HouseholdShoppingItem = {
  itemId: string;
  label: string;
  status: HouseholdShoppingItemStatus;
  createdAt: number;
  updatedAt: number;
  notes?: string;
  assigneeMemberId?: string;
};

export type HouseholdShoppingList = {
  listId: string;
  householdId: string;
  name: string;
  createdAt: number;
  updatedAt: number;
  items: Record<string, HouseholdShoppingItem>;
};

export type HouseholdNotificationRule = {
  ruleId: string;
  householdId: string;
  name: string;
  enabled: boolean;
  trigger: HouseholdNotificationTrigger;
  delivery: HouseholdNotificationDelivery;
  template: string;
  createdAt: number;
  updatedAt: number;
  memberIds: string[];
};

export type HouseholdMobileDeviceBinding = {
  deviceId: string;
  householdId: string;
  memberId: string;
  platform: HouseholdMobilePlatform;
  createdAt: number;
  updatedAt: number;
  pushToken?: string;
  lastSeenAt?: number;
};

export type HouseholdStore = {
  version: HouseholdStoreVersion;
  meta: {
    activeHouseholdId?: string;
    migratedAt?: number;
  };
  households: Record<string, HouseholdRecord>;
  members: Record<string, HouseholdMember>;
  reminders: Record<string, HouseholdReminder>;
  shoppingLists: Record<string, HouseholdShoppingList>;
  notificationRules: Record<string, HouseholdNotificationRule>;
  mobileDeviceBindings: Record<string, HouseholdMobileDeviceBinding>;
};
