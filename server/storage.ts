import { db } from "./db";
import {
  cohorts,
  registrations,
  submissions,
  submissionComments,
  users,
  type Cohort,
  type InsertCohort,
  type Registration,
  type InsertRegistration,
  type Submission,
  type InsertSubmission,
  type SubmissionComment,
  type InsertSubmissionComment,
  type AppUser,
} from "@shared/schema";
import { eq, sql, isNull, isNotNull, and } from "drizzle-orm";

export interface IStorage {
  getCohorts(): Promise<Cohort[]>;
  getCohort(id: number): Promise<Cohort | undefined>;
  createCohort(cohort: InsertCohort): Promise<Cohort>;
  createRegistration(registration: InsertRegistration): Promise<Registration>;
  getRegistration(id: number): Promise<Registration | undefined>;
  getRegistrations(): Promise<Registration[]>;
  getRegistrationsByEmail(email: string): Promise<Registration[]>;
  getRegistrationByStripeSession(sessionId: string): Promise<Registration | undefined>;
  updateRegistrationPayment(id: number, stripeSessionId: string, paymentStatus: string, status: string): Promise<void>;
  updateRegistrationSyncStatus(id: number, synced: boolean): Promise<void>;
  markConfirmationSentIfNeeded(id: number): Promise<boolean>;
  updateRegistrationFirebaseUid(id: number, firebaseUid: string): Promise<void>;
  linkRegistrationsByEmail(email: string, firebaseUid: string): Promise<number>;
  incrementCohortOccupiedSeats(cohortId: number): Promise<void>;
  softDeleteRegistration(id: number): Promise<void>;
  restoreRegistration(id: number): Promise<void>;
  getTrashedRegistrations(): Promise<Registration[]>;

  updateRegistrationImages(id: number, headshotUrl: string | null, businessLogoUrl: string | null): Promise<void>;

  createSubmission(submission: InsertSubmission): Promise<Submission>;
  getSubmissionById(id: number): Promise<Submission | undefined>;
  getSubmissionsBySection(sectionId: string, cohortId: number): Promise<Submission[]>;
  getSubmissionsByUser(firebaseUid: string): Promise<Submission[]>;
  getSubmissionsByCohort(cohortId: number): Promise<Submission[]>;
  updateSubmissionStatus(id: number, status: string): Promise<void>;

  createComment(comment: InsertSubmissionComment): Promise<SubmissionComment>;
  getCommentsBySubmission(submissionId: number): Promise<SubmissionComment[]>;

  upsertUser(firebaseUid: string, email: string | null, displayName: string | null, photoURL: string | null, provider: string | null): Promise<AppUser>;
  getUsers(): Promise<AppUser[]>;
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
    return await db.select().from(registrations).where(isNull(registrations.deletedAt)).orderBy(registrations.id);
  }

  async getRegistrationsByEmail(email: string): Promise<Registration[]> {
    return await db.select().from(registrations)
      .where(and(eq(registrations.email, email), isNull(registrations.deletedAt)))
      .orderBy(registrations.id);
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

  async markConfirmationSentIfNeeded(id: number): Promise<boolean> {
    const [reg] = await db.select().from(registrations).where(eq(registrations.id, id));
    if (!reg || reg.confirmationSent) return false;
    await db.update(registrations)
      .set({ confirmationSent: true })
      .where(eq(registrations.id, id));
    return true;
  }

  async updateRegistrationFirebaseUid(id: number, firebaseUid: string): Promise<void> {
    await db.update(registrations)
      .set({ firebaseUid })
      .where(eq(registrations.id, id));
  }

  async linkRegistrationsByEmail(email: string, firebaseUid: string): Promise<number> {
    const unlinked = await db.select().from(registrations)
      .where(and(eq(registrations.email, email), isNull(registrations.firebaseUid)));
    for (const reg of unlinked) {
      await db.update(registrations)
        .set({ firebaseUid })
        .where(eq(registrations.id, reg.id));
    }
    return unlinked.length;
  }

  async incrementCohortOccupiedSeats(cohortId: number): Promise<void> {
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

  async softDeleteRegistration(id: number): Promise<void> {
    const [reg] = await db.select().from(registrations).where(eq(registrations.id, id));
    if (!reg) return;

    await db.update(registrations)
      .set({ deletedAt: new Date() })
      .where(eq(registrations.id, id));

    if (reg.paymentStatus === "paid") {
      await db.update(cohorts)
        .set({ occupiedSeats: sql`occupied_seats - 1`, isFull: false })
        .where(eq(cohorts.id, reg.cohortId));
    }
  }

  async restoreRegistration(id: number): Promise<void> {
    const [reg] = await db.select().from(registrations).where(eq(registrations.id, id));
    if (!reg) return;

    await db.update(registrations)
      .set({ deletedAt: null })
      .where(eq(registrations.id, id));

    if (reg.paymentStatus === "paid") {
      const [cohort] = await db.select().from(cohorts).where(eq(cohorts.id, reg.cohortId));
      if (cohort) {
        const newOccupied = cohort.occupiedSeats + 1;
        await db.update(cohorts)
          .set({
            occupiedSeats: newOccupied,
            isFull: newOccupied >= cohort.totalSeats,
          })
          .where(eq(cohorts.id, reg.cohortId));
      }
    }
  }

  async getTrashedRegistrations(): Promise<Registration[]> {
    return await db.select().from(registrations).where(isNotNull(registrations.deletedAt)).orderBy(registrations.id);
  }

  async updateRegistrationImages(id: number, headshotUrl: string | null, businessLogoUrl: string | null): Promise<void> {
    const updates: Record<string, any> = {};
    if (headshotUrl !== undefined) updates.headshotUrl = headshotUrl;
    if (businessLogoUrl !== undefined) updates.businessLogoUrl = businessLogoUrl;
    if (Object.keys(updates).length > 0) {
      await db.update(registrations).set(updates).where(eq(registrations.id, id));
    }
  }

  async createSubmission(submission: InsertSubmission): Promise<Submission> {
    const [sub] = await db.insert(submissions).values(submission).returning();
    return sub;
  }

  async getSubmissionById(id: number): Promise<Submission | undefined> {
    const [sub] = await db.select().from(submissions).where(eq(submissions.id, id));
    return sub;
  }

  async getSubmissionsBySection(sectionId: string, cohortId: number): Promise<Submission[]> {
    return await db.select().from(submissions)
      .where(and(eq(submissions.sectionId, sectionId), eq(submissions.cohortId, cohortId)))
      .orderBy(submissions.createdAt);
  }

  async getSubmissionsByUser(firebaseUid: string): Promise<Submission[]> {
    return await db.select().from(submissions)
      .where(eq(submissions.firebaseUid, firebaseUid))
      .orderBy(submissions.createdAt);
  }

  async getSubmissionsByCohort(cohortId: number): Promise<Submission[]> {
    return await db.select().from(submissions)
      .where(eq(submissions.cohortId, cohortId))
      .orderBy(submissions.createdAt);
  }

  async updateSubmissionStatus(id: number, status: string): Promise<void> {
    await db.update(submissions)
      .set({ status, updatedAt: new Date() })
      .where(eq(submissions.id, id));
  }

  async createComment(comment: InsertSubmissionComment): Promise<SubmissionComment> {
    const [c] = await db.insert(submissionComments).values(comment).returning();
    return c;
  }

  async getCommentsBySubmission(submissionId: number): Promise<SubmissionComment[]> {
    return await db.select().from(submissionComments)
      .where(eq(submissionComments.submissionId, submissionId))
      .orderBy(submissionComments.createdAt);
  }

  async upsertUser(firebaseUid: string, email: string | null, displayName: string | null, photoURL: string | null, provider: string | null): Promise<AppUser> {
    const [existing] = await db.select().from(users).where(eq(users.firebaseUid, firebaseUid));
    if (existing) {
      const [updated] = await db.update(users)
        .set({ email, displayName, photoURL, provider, lastSignIn: new Date() })
        .where(eq(users.firebaseUid, firebaseUid))
        .returning();
      return updated;
    }
    const [created] = await db.insert(users)
      .values({ firebaseUid, email, displayName, photoURL, provider, lastSignIn: new Date() })
      .returning();
    return created;
  }

  async getUsers(): Promise<AppUser[]> {
    return await db.select().from(users).orderBy(users.createdAt);
  }
}

export const storage = new DatabaseStorage();
