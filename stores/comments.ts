import { defineStore } from 'pinia';
import { getComments, postComment } from '../services/comments';
import type { BookComment, NewComment } from '../types/comment';

export const useCommentsStore = defineStore('comments', {
  state: () => ({
    commentsByBook: {} as Record<string, BookComment[]>,
  }),
  actions: {
    async fetchComments(apiUrl: string, bookSlug: string) {
      this.commentsByBook[bookSlug] = await getComments(apiUrl, bookSlug);
      return true;
    },
    async addComment(apiUrl: string, comment: NewComment) {
      const saved = await postComment(apiUrl, comment);
      const existing = this.commentsByBook[comment.bookSlug] ?? [];
      this.commentsByBook[comment.bookSlug] = [...existing, saved];
    },
  },
});
