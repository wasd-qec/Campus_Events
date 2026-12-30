// Indexes, created when the API starts (after the books are added).
// Each one makes some reads faster, and every INSERT and UPDATE a little slower.
export const INDEXES: readonly string[] = [
  'CREATE INDEX books_title ON books (title)',
  'CREATE INDEX books_genre_title ON books (genre, title)',
];
