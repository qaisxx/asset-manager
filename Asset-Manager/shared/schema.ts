import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export * from "./models/auth";

// === TABLE DEFINITIONS ===

// Students (Individual Participants)
export const students = pgTable("students", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  studentId: text("student_id").notNull().unique(),
  major: text("major").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Teams
export const teams = pgTable("teams", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  createdAt: timestamp("created_at").defaultNow(),
});

// Team Members (Students in a team)
export const teamMembers = pgTable("team_members", {
  id: serial("id").primaryKey(),
  teamId: integer("team_id").notNull().references(() => teams.id),
  name: text("name").notNull(),
  studentId: text("student_id").notNull(), // Student ID within the team context
});

// Events / Sections
export const events = pgTable("events", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(), // e.g., "Research Projects", "Applied Projects"
  type: text("type").notNull(), // 'individual' or 'team'
  category: text("category").notNull(), // 'academic' or 'skill'
  description: text("description"),
  maxPoints: integer("max_points").default(100),
  createdAt: timestamp("created_at").defaultNow(),
});

// Registrations (Projects)
export const registrations = pgTable("registrations", {
  id: serial("id").primaryKey(),
  eventId: integer("event_id").notNull().references(() => events.id),
  // Polymorphic-like relationship: either studentId OR teamId must be set
  studentId: integer("student_id").references(() => students.id), 
  teamId: integer("team_id").references(() => teams.id),
  projectTitle: text("project_title").notNull(),
  description: text("description"),
  rank: integer("rank"), // 1, 2, 3... (nullable if not ranked)
  score: integer("score"), // Points awarded
  feedback: text("feedback"),
  registeredAt: timestamp("registered_at").defaultNow(),
});

// === RELATIONS ===

export const studentsRelations = relations(students, ({ many }) => ({
  registrations: many(registrations),
}));

export const teamsRelations = relations(teams, ({ many }) => ({
  members: many(teamMembers),
  registrations: many(registrations),
}));

export const teamMembersRelations = relations(teamMembers, ({ one }) => ({
  team: one(teams, {
    fields: [teamMembers.teamId],
    references: [teams.id],
  }),
}));

export const eventsRelations = relations(events, ({ many }) => ({
  registrations: many(registrations),
}));

export const registrationsRelations = relations(registrations, ({ one }) => ({
  event: one(events, {
    fields: [registrations.eventId],
    references: [events.id],
  }),
  student: one(students, {
    fields: [registrations.studentId],
    references: [students.id],
  }),
  team: one(teams, {
    fields: [registrations.teamId],
    references: [teams.id],
  }),
}));

// === BASE SCHEMAS ===

export const insertStudentSchema = createInsertSchema(students).omit({ id: true, createdAt: true });
export const insertTeamSchema = createInsertSchema(teams).omit({ id: true, createdAt: true });
export const insertTeamMemberSchema = createInsertSchema(teamMembers).omit({ id: true });
export const insertEventSchema = createInsertSchema(events).omit({ id: true, createdAt: true });
export const insertRegistrationSchema = createInsertSchema(registrations).omit({ id: true, registeredAt: true });

// === EXPLICIT API CONTRACT TYPES ===

export type Student = typeof students.$inferSelect;
export type Team = typeof teams.$inferSelect;
export type TeamMember = typeof teamMembers.$inferSelect;
export type Event = typeof events.$inferSelect;
export type Registration = typeof registrations.$inferSelect;

// Request Types
export type CreateStudentRequest = z.infer<typeof insertStudentSchema>;
export type CreateTeamRequest = z.infer<typeof insertTeamSchema> & {
  members: z.infer<typeof insertTeamMemberSchema>[];
};
export type CreateEventRequest = z.infer<typeof insertEventSchema>;
export type CreateRegistrationRequest = z.infer<typeof insertRegistrationSchema>;
export type UpdateRegistrationRankRequest = {
  rank?: number;
  score?: number;
  feedback?: string;
};

// Response Types
export type TeamWithMembers = Team & { members: TeamMember[] };
export type RegistrationWithDetails = Registration & {
  event?: Event;
  student?: Student;
  team?: Team;
};

export type DashboardStats = {
  totalStudents: number; // Max 20
  totalTeams: number;    // Max 4
  totalEvents: number;
  totalRegistrations: number;
};
