import AsyncStorage from '@react-native-async-storage/async-storage';
import { Workflow, UserProfile, OfflineCacheInfo } from '../types';

const KEYS = {
  PROFILE: '@masonpro:profile',
  WORKFLOW_PREFIX: '@masonpro:workflow:',
  CHAT_HISTORY: '@masonpro:chat_history',
  API_KEY: '@masonpro:api_key',
} as const;

// ─── Profile ─────────────────────────────────────────────────────────────────

export async function saveProfile(profile: UserProfile): Promise<void> {
  await AsyncStorage.setItem(KEYS.PROFILE, JSON.stringify(profile));
}

export async function loadProfile(): Promise<UserProfile | null> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.PROFILE);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// ─── API Key ──────────────────────────────────────────────────────────────────

export async function saveApiKey(key: string): Promise<void> {
  await AsyncStorage.setItem(KEYS.API_KEY, key);
}

export async function loadApiKey(): Promise<string> {
  const key = await AsyncStorage.getItem(KEYS.API_KEY);
  return key ?? '';
}

// ─── Workflow Cache ───────────────────────────────────────────────────────────

export async function cacheWorkflow(workflow: Workflow): Promise<void> {
  const key = KEYS.WORKFLOW_PREFIX + workflow.taskId;
  const withTimestamp: Workflow = { ...workflow, cachedAt: Date.now() };
  await AsyncStorage.setItem(key, JSON.stringify(withTimestamp));
}

export async function loadCachedWorkflow(taskId: string): Promise<Workflow | null> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.WORKFLOW_PREFIX + taskId);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function listCachedWorkflows(): Promise<OfflineCacheInfo[]> {
  try {
    const allKeys = await AsyncStorage.getAllKeys();
    const workflowKeys = allKeys.filter(k => k.startsWith(KEYS.WORKFLOW_PREFIX));
    const items: OfflineCacheInfo[] = [];

    for (const key of workflowKeys) {
      const raw = await AsyncStorage.getItem(key);
      if (raw) {
        const wf: Workflow = JSON.parse(raw);
        items.push({
          taskId: wf.taskId,
          taskName: wf.taskName,
          cachedAt: wf.cachedAt ?? 0,
          sizeKb: Math.ceil(raw.length / 1024),
        });
      }
    }

    return items.sort((a, b) => b.cachedAt - a.cachedAt);
  } catch {
    return [];
  }
}

export async function deleteCachedWorkflow(taskId: string): Promise<void> {
  await AsyncStorage.removeItem(KEYS.WORKFLOW_PREFIX + taskId);
}

export async function clearAllWorkflowCache(): Promise<void> {
  const allKeys = await AsyncStorage.getAllKeys();
  const workflowKeys = allKeys.filter(k => k.startsWith(KEYS.WORKFLOW_PREFIX));
  await AsyncStorage.multiRemove(workflowKeys);
}

// ─── Chat History ─────────────────────────────────────────────────────────────

export async function saveChatHistory(messages: object[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.CHAT_HISTORY, JSON.stringify(messages));
}

export async function loadChatHistory(): Promise<object[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.CHAT_HISTORY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function clearChatHistory(): Promise<void> {
  await AsyncStorage.removeItem(KEYS.CHAT_HISTORY);
}
