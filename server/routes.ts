import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { appendRegistrationToSheet } from "./lib/google-sheets";

// This would ideally be an environment variable or configuration
// For this MVP, we might need the user to provide a Spreadsheet ID if they want it to work.
// We can log a warning if it's not set.
const GOOGLE_SHEET_ID = process.env.GOOGLE_SHEET_ID;

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  // Cohorts List
  app.get(api.cohorts.list.path, async (req, res) => {
    const cohorts = await storage.getCohorts();
    res.json(cohorts);
  });

  // Get Cohort
  app.get(api.cohorts.get.path, async (req, res) => {
    const cohort = await storage.getCohort(Number(req.params.id));
    if (!cohort) {
      return res.status(404).json({ message: 'Cohort not found' });
    }
    res.json(cohort);
  });

  // Create Registration
  app.post(api.registrations.create.path, async (req, res) => {
    try {
      const input = api.registrations.create.input.parse(req.body);
      
      // Check capacity first
      const cohort = await storage.getCohort(input.cohortId);
      if (!cohort) {
        return res.status(404).json({ message: "Cohort not found" });
      }
      
      if (cohort.isFull) {
        return res.status(409).json({ message: "This cohort is already full." });
      }

      const registration = await storage.createRegistration(input);
      
      // Update seats
      await storage.incrementCohortOccupiedSeats(input.cohortId);

      // Try to sync to Google Sheets
      if (GOOGLE_SHEET_ID) {
          try {
              const synced = await appendRegistrationToSheet(GOOGLE_SHEET_ID, registration);
              if (synced) {
                  await storage.updateRegistrationSyncStatus(registration.id, true);
              }
          } catch (e) {
              console.error("Background Google Sheet sync failed:", e);
              // Don't fail the request if sheet sync fails
          }
      } else {
          console.log("GOOGLE_SHEET_ID not set, skipping sync.");
      }

      res.status(201).json(registration);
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

  // Seed Data Endpoint (Internal use or auto-run)
  await seedCohorts();

  return httpServer;
}

async function seedCohorts() {
    const existing = await storage.getCohorts();
    if (existing.length > 0) return;

    console.log("Seeding cohorts...");
    
    const cohortsData = [
        { name: "March 2026", month: 3, year: 2026, startDate: new Date("2026-03-01"), endDate: new Date("2026-03-31") },
        { name: "April 2026", month: 4, year: 2026, startDate: new Date("2026-04-01"), endDate: new Date("2026-04-30") },
        { name: "May 2026", month: 5, year: 2026, startDate: new Date("2026-05-01"), endDate: new Date("2026-05-31") },
        { name: "June 2026", month: 6, year: 2026, startDate: new Date("2026-06-01"), endDate: new Date("2026-06-30") },
        { name: "July 2026", month: 7, year: 2026, startDate: new Date("2026-07-01"), endDate: new Date("2026-07-31") },
        { name: "August 2026", month: 8, year: 2026, startDate: new Date("2026-08-01"), endDate: new Date("2026-08-31") },
    ];

    for (const c of cohortsData) {
        await storage.createCohort(c);
    }
    console.log("Seeding complete.");
}
