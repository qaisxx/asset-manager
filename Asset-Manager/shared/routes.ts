import { z } from 'zod';
import { 
  insertStudentSchema, 
  insertTeamSchema, 
  insertTeamMemberSchema, 
  insertEventSchema, 
  insertRegistrationSchema,
  students,
  teams,
  events,
  registrations
} from './schema';

// ============================================
// SHARED ERROR SCHEMAS
// ============================================
export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
  conflict: z.object({
    message: z.string(),
  }),
};

// ============================================
// API CONTRACT
// ============================================
export const api = {
  students: {
    list: {
      method: 'GET' as const,
      path: '/api/students',
      responses: {
        200: z.array(z.custom<typeof students.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/students',
      input: insertStudentSchema,
      responses: {
        201: z.custom<typeof students.$inferSelect>(),
        400: errorSchemas.validation,
        409: errorSchemas.conflict, // Limit reached
      },
    },
  },
  teams: {
    list: {
      method: 'GET' as const,
      path: '/api/teams',
      responses: {
        200: z.array(z.custom<typeof teams.$inferSelect & { members: any[] }>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/teams',
      input: insertTeamSchema.extend({
        members: z.array(insertTeamMemberSchema).min(5).max(5), // Constraint: 5 students
      }),
      responses: {
        201: z.custom<typeof teams.$inferSelect & { members: any[] }>(),
        400: errorSchemas.validation,
        409: errorSchemas.conflict, // Limit reached
      },
    },
  },
  events: {
    list: {
      method: 'GET' as const,
      path: '/api/events',
      responses: {
        200: z.array(z.custom<typeof events.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/events',
      input: insertEventSchema,
      responses: {
        201: z.custom<typeof events.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
  },
  registrations: {
    list: {
      method: 'GET' as const,
      path: '/api/registrations',
      input: z.object({
        eventId: z.string().optional(),
      }).optional(),
      responses: {
        200: z.array(z.any()), // Complex join type
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/registrations',
      input: insertRegistrationSchema,
      responses: {
        201: z.custom<typeof registrations.$inferSelect>(),
        400: errorSchemas.validation,
        409: errorSchemas.conflict, // Limit reached
      },
    },
    update: {
      method: 'PATCH' as const,
      path: '/api/registrations/:id',
      input: z.object({
        rank: z.number().optional(),
        score: z.number().optional(),
        feedback: z.string().optional(),
      }),
      responses: {
        200: z.custom<typeof registrations.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
  },
  dashboard: {
    stats: {
      method: 'GET' as const,
      path: '/api/dashboard/stats',
      responses: {
        200: z.object({
          totalStudents: z.number(),
          totalTeams: z.number(),
          totalEvents: z.number(),
          totalRegistrations: z.number(),
        }),
      },
    },
  },
};

// ============================================
// REQUIRED: buildUrl helper
// ============================================
export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
