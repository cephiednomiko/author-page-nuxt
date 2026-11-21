import axios from 'axios';
import type { BookComment, NewComment } from '../types/comment';

function isComment(value: unknown): value is BookComment {
  if (typeof value !== 'object' || value === null || Array.isArray(value))
    return false;
  const comment = value as Record<string, unknown>;
  return (
    (typeof comment.id === 'string' ||
      (typeof comment.id === 'number' && Number.isFinite(comment.id))) &&
    typeof comment.bookSlug === 'string' &&
    typeof comment.author === 'string' &&
    typeof comment.content === 'string' &&
    typeof comment.rating === 'number' &&
    Number.isInteger(comment.rating) &&
    comment.rating >= 1 &&
    comment.rating <= 5
  );
}

export async function getComments(
  apiUrl: string,
  bookSlug: string,
): Promise<BookComment[]> {
  const { data } = await axios.get<unknown>('/comments', {
    baseURL: apiUrl,
    params: { bookSlug },
  });
  if (
    !Array.isArray(data) ||
    !data.every(isComment) ||
    data.some((comment) => comment.bookSlug !== bookSlug)
  ) {
    throw new Error('Nieprawidłowy format komentarzy.');
  }
  return data;
}

export async function postComment(
  apiUrl: string,
  comment: NewComment,
): Promise<BookComment> {
  const { data } = await axios.post<unknown>('/comments', comment, {
    baseURL: apiUrl,
  });
  if (!isComment(data) || data.bookSlug !== comment.bookSlug) {
    throw new Error('Nieprawidłowa odpowiedź zapisu komentarza.');
  }
  return data;
}
