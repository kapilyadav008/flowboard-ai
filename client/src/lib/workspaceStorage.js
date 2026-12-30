const STORAGE_KEY = 'flowboard_workspace_token';

export function getStoredWorkspaceToken() {
  try {
    return window.localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredWorkspaceToken(token) {
  try {
    if (token) {
      window.localStorage.setItem(STORAGE_KEY, token);
    }
  } catch {
    // Ignore storage quota/privacy errors gracefully.
  }
}

export function clearStoredWorkspaceToken() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage errors gracefully.
  }
}
