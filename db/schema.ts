import { integer, primaryKey, sqliteTable, text } from 'drizzle-orm/sqlite-core';

export const portfolioContent = sqliteTable('portfolio_content', {
  id: text('id').primaryKey(),
  contentJson: text('content_json').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const portfolioFiles = sqliteTable('portfolio_files', {
  id: text('id').primaryKey(),
  mimeType: text('mime_type').notNull(),
  fileName: text('file_name').notNull(),
  size: integer('size').notNull(),
  chunkCount: integer('chunk_count').notNull(),
  updatedAt: text('updated_at').notNull(),
});

export const portfolioFileChunks = sqliteTable(
  'portfolio_file_chunks',
  {
    fileId: text('file_id').notNull(),
    idx: integer('idx').notNull(),
    dataBase64: text('data_base64').notNull(),
  },
  (table) => [primaryKey({ columns: [table.fileId, table.idx] })],
);
