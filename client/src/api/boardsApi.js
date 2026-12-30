import { apiRequest } from '../lib/api.js';

export function fetchBoards() {
  return apiRequest('/boards');
}

export function fetchBoard(boardId) {
  return apiRequest(`/boards/${boardId}`);
}

export function createBoard(payload) {
  return apiRequest('/boards', {
    method: 'POST',
    body: payload,
  });
}

export function updateBoard(boardId, payload) {
  return apiRequest(`/boards/${boardId}`, {
    method: 'PATCH',
    body: payload,
  });
}

export function deleteBoard(boardId, version) {
  const query = version !== undefined ? `?version=${encodeURIComponent(version)}` : '';
  return apiRequest(`/boards/${boardId}${query}`, {
    method: 'DELETE',
  });
}

export function createList(boardId, payload) {
  return apiRequest(`/boards/${boardId}/lists`, {
    method: 'POST',
    body: payload,
  });
}

export function updateList(boardId, listId, payload) {
  return apiRequest(`/boards/${boardId}/lists/${encodeURIComponent(listId)}`, {
    method: 'PATCH',
    body: payload,
  });
}

export function deleteList(boardId, listId, version) {
  return apiRequest(`/boards/${boardId}/lists/${encodeURIComponent(listId)}`, {
    method: 'DELETE',
    body: { version },
  });
}

export function createCard(boardId, listId, payload) {
  return apiRequest(`/boards/${boardId}/lists/${encodeURIComponent(listId)}/cards`, {
    method: 'POST',
    body: payload,
  });
}

export function updateCard(boardId, listId, cardId, payload) {
  return apiRequest(
    `/boards/${boardId}/lists/${encodeURIComponent(listId)}/cards/${encodeURIComponent(cardId)}`,
    {
      method: 'PATCH',
      body: payload,
    }
  );
}

export function deleteCard(boardId, listId, cardId, version) {
  return apiRequest(
    `/boards/${boardId}/lists/${encodeURIComponent(listId)}/cards/${encodeURIComponent(cardId)}`,
    {
      method: 'DELETE',
      body: { version },
    }
  );
}

export function moveCard(boardId, cardId, payload) {
  return apiRequest(
    `/boards/${boardId}/cards/${encodeURIComponent(cardId)}/move`,
    {
      method: 'PATCH',
      body: payload,
    }
  );
}

export function generateBoardSummary(boardId) {
  return apiRequest(`/boards/${boardId}/summary`, {
    method: 'POST',
  });
}
