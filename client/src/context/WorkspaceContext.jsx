import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { apiRequest } from '../lib/api.js';
import {
  getStoredWorkspaceToken,
  setStoredWorkspaceToken,
  clearStoredWorkspaceToken,
} from '../lib/workspaceStorage.js';

const WorkspaceContext = createContext(null);

let pendingInitPromise = null;

async function initializeWorkspace() {
  const existingToken = getStoredWorkspaceToken();

  if (existingToken) {
    try {
      const workspace = await apiRequest('/workspaces/me', { token: existingToken });
      return workspace;
    } catch (error) {
      if (error.status !== 401) {
        throw error;
      }
      clearStoredWorkspaceToken();
    }
  }

  const created = await apiRequest('/workspaces', {
    method: 'POST',
    auth: false,
    body: { label: 'Guest Workspace' },
  });

  setStoredWorkspaceToken(created.token);
  return created.workspace;
}

function getOrCreateWorkspacePromise() {
  if (!pendingInitPromise) {
    pendingInitPromise = initializeWorkspace().finally(() => {
      pendingInitPromise = null;
    });
  }
  return pendingInitPromise;
}

export function WorkspaceProvider({ children }) {
  const [workspace, setWorkspace] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    setStatus('loading');
    setError(null);
    try {
      const ws = await getOrCreateWorkspacePromise();
      setWorkspace(ws);
      setStatus('ready');
    } catch (err) {
      setError(err);
      setStatus('error');
    }
  }, []);

  useEffect(() => {
    let active = true;
    getOrCreateWorkspacePromise()
      .then((ws) => {
        if (!active) return;
        setWorkspace(ws);
        setStatus('ready');
      })
      .catch((err) => {
        if (!active) return;
        setError(err);
        setStatus('error');
      });

    return () => {
      active = false;
    };
  }, []);

  return (
    <WorkspaceContext.Provider value={{ workspace, status, error, retry: load }}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) {
    throw new Error('useWorkspace must be used within a WorkspaceProvider.');
  }
  return ctx;
}
