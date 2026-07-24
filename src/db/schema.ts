import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  real,
} from "drizzle-orm/pg-core";

export const prizes = pgTable("prizes", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description").default(""),
  emoji: text("emoji").notNull().default("🎁"),
  color: text("color").notNull().default("#6366f1"),
  probability: real("probability").notNull().default(10),
  active: boolean("active").notNull().default(true),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const spinResults = pgTable("spin_results", {
  id: serial("id").primaryKey(),
  customerName: text("customer_name").notNull().default(""),
  prizeId: integer("prize_id")
    .references(() => prizes.id)
    .notNull(),
  prizeName: text("prize_name").notNull(),
  spunAt: timestamp("spun_at").defaultNow().notNull(),
});
