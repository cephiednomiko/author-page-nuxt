export interface BookDetail {
  label: string;
  value: string;
}

export interface Book {
  id: number;
  slug: string;
  title: string;
  shortTitle: string;
  subtitle?: string;
  cover: string;
  excerpt: string;
  details: BookDetail[];
}
