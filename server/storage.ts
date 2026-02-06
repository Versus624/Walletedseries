import { db } from "./db";
import {
  cohorts,
  registrations,
  type Cohort,
  type InsertCohort,
  type Registration,
  type InsertRegistration,
} from "@shared/schema";
import { eq, sql } from "drizzle-orm";

export interface IStorage {
  getCohorts(): Promise<Cohort[]>;
  getCohort(id: number): Promise<Cohort | undefined>;
  createCohort(cohort: InsertCohort): Promise<Cohort>;
  createRegistration(registration: InsertRegistration): Promise<Registration>;
  getRegistration(id: number): Promise<Registration | undefined>;
  getRegistrations(): Promise<Registration[]>;
  getRegistrationByStripeSession(sessionId: string): Promise<Registration | undefined>;
  updateRegistrationPayment(id: number, stripeSessionId: string, paymentStatus: string, status: string): Promise<void>;
  updateRegistrationSyncStatus(id: number, synced: boolean): Promise<void>;
  incrementCohortOccupiedSeats(cohortId: number): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getCohorts(): Promise<Cohort[]> {
    return await db.select().from(cohorts).orderBy(cohorts.startDate);
  }

  async getCohort(id: number): Promise<Cohort | undefined> {
    const [cohort] = await db.select().from(cohorts).where(eq(cohorts.id, id));
    return cohort;
  }

  async createCohort(insertCohort: InsertCohort): Promise<Cohort> {
    const [cohort] = await db
      .insert(cohorts)
      .values(insertCohort)
      .returning();
    return cohort;
  }

  async createRegistration(insertRegistration: InsertRegistration): Promise<Registration> {
    const [registration] = await db
      .insert(registrations)
      .values(insertRegistration)
      .returning();
    return registration;
  }

  async getRegistration(id: number): Promise<Registration | undefined> {
    const [registration] = await db.select().from(registrations).where(eq(registrations.id, id));
    return registration;
  }

  async getRegistrations(): Promise<Registration[]> {
    return await db.select().from(registrations).orderBy(registrations.id);
  }

  async getRegistrationByStripeSession(sessionId: string): Promise<Registration | undefined> {
    const [registration] = await db.select().from(registrations).where(eq(registrations.stripeSessionId, sessionId));
    return registration;
  }

  async updateRegistrationPayment(id: number, stripeSessionId: string, paymentStatus: string, status: string): Promise<void> {
    await db.update(registrations)
      .set({ stripeSessionId, paymentStatus, status })
      .where(eq(registrations.id, id));
  }

  async updateRegistrationSyncStatus(id: number, synced: boolean): Promise<void> {
    await db.update(registrations)
        .set({ syncedToSheets: synced })
        .where(eq(registrations.id, id));
  }

  async incrementCohortOccupiedSeats(cohortId: number): Promise<void> {
    // This is a simple increment. In a real high-concurrency app, we might need transactions.
    const cohort = await this.getCohort(cohortId);
    if (cohort && cohort.occupiedSeats < cohort.totalSeats) {
        const newOccupied = cohort.occupiedSeats + 1;
        const isFull = newOccupied >= cohort.totalSeats;
        
        await db.update(cohorts)
            .set({ 
                occupiedSeats: newOccupied,
                isFull: isFull
            })
            .where(eq(cohorts.id, cohortId));
    }
  }
}

export const storage = new DatabaseStorage();
