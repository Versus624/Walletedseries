import { z } from 'zod';
import { insertRegistrationSchema, cohorts, registrations } from './schema';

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
  full: z.object({
    message: z.string(),
  })
};

export const api = {
  cohorts: {
    list: {
      method: 'GET' as const,
      path: '/api/cohorts',
      responses: {
        200: z.array(z.custom<typeof cohorts.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/cohorts/:id',
      responses: {
        200: z.custom<typeof cohorts.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    }
  },
  registrations: {
    create: {
      method: 'POST' as const,
      path: '/api/registrations',
      input: insertRegistrationSchema,
      responses: {
        201: z.custom<typeof registrations.$inferSelect>(),
        400: errorSchemas.validation,
        409: errorSchemas.full, // Conflict if cohort is full
      },
    },
  },
};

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
