import { pgTable, text, timestamp, uuid, foreignKey } from 'drizzle-orm/pg-core';
import { relations } from 'drizzle-orm';

export const customLists = pgTable('custom_lists', {
  id: uuid('id').primaryKey().defaultRandom(),
  name: text('name').notNull(),
  description: text('description'),
  // user_id: text('user_id').notNull(), // Assuming you'll add user authentication later
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const vocabularyItems = pgTable('vocabulary_items', {
  id: uuid('id').primaryKey().defaultRandom(),
  customListId: uuid('custom_list_id').notNull().references(() => customLists.id, { onDelete: 'cascade' }),
  word: text('word').notNull(),
  definition: text('definition').notNull(),
  exampleSentence: text('example_sentence'),
  createdAt: timestamp('created_at', { withTimezone: true }).defaultNow().notNull(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).defaultNow().notNull(),
});

export const customListRelations = relations(customLists, ({ many }) => ({
  items: many(vocabularyItems),
}));

export const vocabularyItemRelations = relations(vocabularyItems, ({ one }) => ({
  list: one(customLists, {
    fields: [vocabularyItems.customListId],
    references: [customLists.id],
  }),
}));
