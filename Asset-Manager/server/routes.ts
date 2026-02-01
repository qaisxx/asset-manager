import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api, errorSchemas } from "@shared/routes";
import { z } from "zod";
import { setupAuth, registerAuthRoutes } from "./replit_integrations/auth";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Auth Setup
  await setupAuth(app);
  registerAuthRoutes(app);

  // Students
  app.get(api.students.list.path, async (req, res) => {
    const students = await storage.getStudents();
    res.json(students);
  });

  app.post(api.students.create.path, async (req, res) => {
    try {
      const input = api.students.create.input.parse(req.body);
      const student = await storage.createStudent(input);
      res.status(201).json(student);
    } catch (err) {
      if (err instanceof Error && err.message.includes("limit reached")) {
        return res.status(409).json({ message: err.message });
      }
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Teams
  app.get(api.teams.list.path, async (req, res) => {
    const teams = await storage.getTeams();
    res.json(teams);
  });

  app.post(api.teams.create.path, async (req, res) => {
    try {
      const input = api.teams.create.input.parse(req.body);
      const team = await storage.createTeam(input);
      res.status(201).json(team);
    } catch (err) {
      if (err instanceof Error && err.message.includes("limit reached")) {
        return res.status(409).json({ message: err.message });
      }
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Events
  app.get(api.events.list.path, async (req, res) => {
    const events = await storage.getEvents();
    res.json(events);
  });

  app.post(api.events.create.path, async (req, res) => {
    try {
      const input = api.events.create.input.parse(req.body);
      const event = await storage.createEvent(input);
      res.status(201).json(event);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Registrations
  app.get(api.registrations.list.path, async (req, res) => {
    const eventId = req.query.eventId ? Number(req.query.eventId) : undefined;
    const registrations = await storage.getRegistrations(eventId);
    res.json(registrations);
  });

  app.post(api.registrations.create.path, async (req, res) => {
    try {
      const input = api.registrations.create.input.parse(req.body);
      const registration = await storage.createRegistration(input);
      res.status(201).json(registration);
    } catch (err) {
      if (err instanceof Error && (err.message.includes("limit reached") || err.message.includes("Already registered"))) {
        return res.status(409).json({ message: err.message });
      }
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  app.patch(api.registrations.update.path, async (req, res) => {
    try {
      const id = Number(req.params.id);
      const input = api.registrations.update.input.parse(req.body);
      const updated = await storage.updateRegistration(id, input);
      res.json(updated);
    } catch (err) {
       if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0].path.join('.'),
        });
      }
      throw err;
    }
  });

  // Dashboard
  app.get(api.dashboard.stats.path, async (req, res) => {
    const stats = await storage.getStats();
    res.json(stats);
  });

  // Seed Data (on startup if empty)
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const eventsCount = await storage.getEventCount();
  if (eventsCount === 0) {
    console.log("Seeding database...");
    
    // Create Events
    const ev1 = await storage.createEvent({
      name: "Research Projects",
      type: "individual",
      category: "academic",
      description: "Academic research projects by individual students",
      maxPoints: 100
    });
    
    const ev2 = await storage.createEvent({
      name: "Applied Projects",
      type: "team",
      category: "skill",
      description: "Practical implementation projects by teams",
      maxPoints: 100
    });

    // Create Students
    const s1 = await storage.createStudent({ name: "Ahmed Ali", studentId: "S001", major: "Computer Science" });
    const s2 = await storage.createStudent({ name: "Sara Mohamed", studentId: "S002", major: "Engineering" });

    // Create Team
    await storage.createTeam({
      name: "Alpha Team",
      members: [
        { name: "Member 1", studentId: "T1S1" },
        { name: "Member 2", studentId: "T1S2" },
        { name: "Member 3", studentId: "T1S3" },
        { name: "Member 4", studentId: "T1S4" },
        { name: "Member 5", studentId: "T1S5" },
      ]
    });

    // Create Registrations
    await storage.createRegistration({
      eventId: ev1.id,
      studentId: s1.id,
      projectTitle: "AI in Healthcare",
      description: "Using AI to diagnose diseases",
    });

    console.log("Database seeded!");
  }
}
