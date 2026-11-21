export interface NewComment {
  bookSlug: string;
  author: string;
  content: string;
  rating: number;
}

export interface BookComment extends NewComment {
  id: number | string;
}
