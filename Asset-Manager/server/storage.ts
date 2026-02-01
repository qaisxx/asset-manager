import { db } from "./db";
import {
  students,
  teams,
  teamMembers,
  events,
  registrations,
  type CreateStudentRequest,
  type CreateTeamRequest,
  type CreateEventRequest,
  type CreateRegistrationRequest,
  type UpdateRegistrationRankRequest,
  type Student,
  type Team,
  type TeamWithMembers,
  type Event,
  type Registration,
  type DashboardStats,
  users
} from "@shared/schema";
import { eq, count, and } from "drizzle-orm";
import { authStorage } from "./replit_integrations/auth/storage"; // Import auth storage

export interface IStorage {
  // Students
  getStudents(): Promise<Student[]>;
  getStudent(id: number): Promise<Student | undefined>;
  createStudent(student: CreateStudentRequest): Promise<Student>;
  getStudentCount(): Promise<number>;

  // Teams
  getTeams(): Promise<TeamWithMembers[]>;
  getTeam(id: number): Promise<TeamWithMembers | undefined>;
  createTeam(team: CreateTeamRequest): Promise<TeamWithMembers>;
  getTeamCount(): Promise<number>;

  // Events
  getEvents(): Promise<Event[]>;
  createEvent(event: CreateEventRequest): Promise<Event>;
  getEventCount(): Promise<number>;

  // Registrations
  getRegistrations(eventId?: number): Promise<any[]>;
  createRegistration(registration: CreateRegistrationRequest): Promise<Registration>;
  updateRegistration(id: number, update: UpdateRegistrationRankRequest): Promise<Registration>;
  getRegistrationCount(): Promise<number>;
  getParticipantRegistrationCount(studentId?: number, teamId?: number): Promise<number>;

  // Dashboard
  getStats(): Promise<DashboardStats>;
}

export class DatabaseStorage implements IStorage {
  // Students
  async getStudents(): Promise<Student[]> {
    return await db.select().from(students);
  }

  async getStudent(id: number): Promise<Student | undefined> {
    const [student] = await db.select().from(students).where(eq(students.id, id));
    return student;
  }

  async createStudent(student: CreateStudentRequest): Promise<Student> {
    const currentCount = await this.getStudentCount();
    if (currentCount >= 20) {
      throw new Error("Student limit reached (Max 20)");
    }
    const [newStudent] = await db.insert(students).values(student).returning();
    return newStudent;
  }

  async getStudentCount(): Promise<number> {
    const [result] = await db.select({ count: count() }).from(students);
    return result.count;
  }

  // Teams
  async getTeams(): Promise<TeamWithMembers[]> {
    const allTeams = await db.select().from(teams);
    const results: TeamWithMembers[] = [];
    
    for (const team of allTeams) {
      const members = await db.select().from(teamMembers).where(eq(teamMembers.teamId, team.id));
      results.push({ ...team, members });
    }
    return results;
  }

  async getTeam(id: number): Promise<TeamWithMembers | undefined> {
    const [team] = await db.select().from(teams).where(eq(teams.id, id));
    if (!team) return undefined;
    
    const members = await db.select().from(teamMembers).where(eq(teamMembers.teamId, id));
    return { ...team, members };
  }

  async createTeam(teamReq: CreateTeamRequest): Promise<TeamWithMembers> {
    const currentCount = await this.getTeamCount();
    if (currentCount >= 4) {
      throw new Error("Team limit reached (Max 4)");
    }
    
    // Transaction ideally, but doing sequentially for simplicity with simple drizzle setup
    const [newTeam] = await db.insert(teams).values({ name: teamReq.name }).returning();
    
    const membersToInsert = teamReq.members.map(m => ({ ...m, teamId: newTeam.id }));
    const members = await db.insert(teamMembers).values(membersToInsert).returning();
    
    return { ...newTeam, members };
  }

  async getTeamCount(): Promise<number> {
    const [result] = await db.select({ count: count() }).from(teams);
    return result.count;
  }

  // Events
  async getEvents(): Promise<Event[]> {
    return await db.select().from(events);
  }

  async createEvent(event: CreateEventRequest): Promise<Event> {
    const [newEvent] = await db.insert(events).values(event).returning();
    return newEvent;
  }

  async getEventCount(): Promise<number> {
    const [result] = await db.select({ count: count() }).from(events);
    return result.count;
  }

  // Registrations
  async getRegistrations(eventId?: number): Promise<any[]> {
    let query = db.select({
      id: registrations.id,
      eventId: registrations.eventId,
      studentId: registrations.studentId,
      teamId: registrations.teamId,
      projectTitle: registrations.projectTitle,
      description: registrations.description,
      rank: registrations.rank,
      score: registrations.score,
      feedback: registrations.feedback,
      eventName: events.name,
      studentName: students.name,
      teamName: teams.name,
    })
    .from(registrations)
    .leftJoin(events, eq(registrations.eventId, events.id))
    .leftJoin(students, eq(registrations.studentId, students.id))
    .leftJoin(teams, eq(registrations.teamId, teams.id));

    if (eventId) {
      // @ts-ignore
      query = query.where(eq(registrations.eventId, eventId));
    }
    
    return await query;
  }

  async createRegistration(reg: CreateRegistrationRequest): Promise<Registration> {
    const participantCount = await this.getParticipantRegistrationCount(reg.studentId ?? undefined, reg.teamId ?? undefined);
    
    if (participantCount >= 5) {
      throw new Error("Participation limit reached (Max 5 events per participant)");
    }

    // Check if already registered for THIS event
    // Using a simpler query for checking existence
    let existing;
    if (reg.studentId) {
       [existing] = await db.select().from(registrations)
        .where(and(eq(registrations.eventId, reg.eventId), eq(registrations.studentId, reg.studentId)));
    } else if (reg.teamId) {
       [existing] = await db.select().from(registrations)
        .where(and(eq(registrations.eventId, reg.eventId), eq(registrations.teamId, reg.teamId)));
    }

    if (existing) {
       throw new Error("Already registered for this event");
    }

    const [newReg] = await db.insert(registrations).values(reg).returning();
    return newReg;
  }

  async updateRegistration(id: number, update: UpdateRegistrationRankRequest): Promise<Registration> {
    const [updated] = await db.update(registrations)
      .set(update)
      .where(eq(registrations.id, id))
      .returning();
    return updated;
  }

  async getRegistrationCount(): Promise<number> {
    const [result] = await db.select({ count: count() }).from(registrations);
    return result.count;
  }

  async getParticipantRegistrationCount(studentId?: number, teamId?: number): Promise<number> {
    if (!studentId && !teamId) return 0;
    
    let whereClause;
    if (studentId) {
      whereClause = eq(registrations.studentId, studentId);
    } else {
      whereClause = eq(registrations.teamId, teamId!);
    }

    const [result] = await db.select({ count: count() })
      .from(registrations)
      .where(whereClause);
      
    return result.count;
  }

  // Dashboard
  async getStats(): Promise<DashboardStats> {
    const [students, teams, events, regs] = await Promise.all([
      this.getStudentCount(),
      this.getTeamCount(),
      this.getEventCount(),
      this.getRegistrationCount(),
    ]);

    return {
      totalStudents: students,
      totalTeams: teams,
      totalEvents: events,
      totalRegistrations: regs,
    };
  }
}

export const storage = new DatabaseStorage();
