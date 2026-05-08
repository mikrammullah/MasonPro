import { useState, useCallback } from 'react';
import { Workflow } from '../types';
import { fetchWorkflow } from '../services/aiService';
import { cacheWorkflow, loadCachedWorkflow } from '../services/storageService';

type WorkflowState =
  | { status: 'idle' }
  | { status: 'loading' }
  | { status: 'success'; workflow: Workflow; fromCache: boolean }
  | { status: 'error'; message: string };

export function useWorkflow() {
  const [state, setState] = useState<WorkflowState>({ status: 'idle' });

  const load = useCallback(async (taskId: string, taskName: string, forceRefresh = false) => {
    setState({ status: 'loading' });

    try {
      // 1. Try cache first (unless force refresh)
      if (!forceRefresh) {
        const cached = await loadCachedWorkflow(taskId);
        if (cached) {
          setState({ status: 'success', workflow: cached, fromCache: true });
          return;
        }
      }

      // 2. Fetch from AI
      const workflow = await fetchWorkflow(taskId, taskName);
      setState({ status: 'success', workflow, fromCache: false });

      // 3. Auto-cache after successful fetch
      await cacheWorkflow(workflow);
    } catch (err: any) {
      // 4. Fallback to cache on network error
      const cached = await loadCachedWorkflow(taskId);
      if (cached) {
        setState({ status: 'success', workflow: cached, fromCache: true });
      } else {
        setState({
          status: 'error',
          message: err?.message ?? 'Failed to load workflow',
        });
      }
    }
  }, []);

  const reset = useCallback(() => {
    setState({ status: 'idle' });
  }, []);

  return { state, load, reset };
}
