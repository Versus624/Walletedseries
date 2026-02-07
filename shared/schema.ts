import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===

export const cohorts = pgTable("cohorts", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(), // e.g., "March 2026"
  month: integer("month").notNull(), // 1-12
  year: integer("year").notNull(), // 2026
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  totalSeats: integer("total_seats").notNull().default(12),
  occupiedSeats: integer("occupied_seats").notNull().default(0),
  isFull: boolean("is_full").notNull().default(false),
});

export const registrations = pgTable("registrations", {
  id: serial("id").primaryKey(),
  cohortId: integer("cohort_id").notNull().references(() => cohorts.id),
  
  // Section 1: Basic Business Info
  businessName: text("business_name").notNull(),
  firstName: text("first_name").notNull(),
  lastName: text("last_name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  location: text("location").notNull(), // City and State
  website: text("website").notNull(),
  category: text("category").notNull(), // Food, beverage, retail, art, services, other

  // Section 2: iPhone Requirement
  hasIphone: boolean("has_iphone").notNull(),
  iphoneModel: text("iphone_model").notNull(),
  comfortableWithPayments: text("comfortable_with_payments").notNull(), // Yes, Somewhat, No

  // Section 3: Business Structure
  hasLlc: text("has_llc").notNull(), // Yes, No, In progress
  llcState: text("llc_state").notNull(),
  hasEin: text("has_ein").notNull(), // Yes, No, In progress

  // Section 4: Operations
  operatingTime: text("operating_time").notNull(),
  acceptsDigitalPayments: text("accepts_digital_payments").notNull(),
  paymentMethods: text("payment_methods").notNull(), // Multi-select stored as comma-separated string or handled in app logic

  // Section 5: Wallet & Onboarding
  hasBankAccount: boolean("has_bank_account").notNull(),
  willingKyc: boolean("willing_kyc").notNull(),

  // Section 6: Market Participation
  marketAvailability: text("market_availability").notNull(),
  productsToSell: text("products_to_sell").notNull(),
  priceRange: text("price_range").notNull(),
  hasSoldBefore: boolean("has_sold_before").notNull(),

  // Section 7: Goals
  goals: text("goals").notNull(),
  successVision: text("success_vision").notNull(),
  willingToAttend: boolean("willing_to_attend").notNull(),

  // Section 8: Communication
  communicationPref: text("communication_pref").notNull(),
  consentUpdates: boolean("consent_updates").notNull().default(false),
  accommodations: text("accommodations").notNull(),

  status: text("status").notNull().default("pending_payment"), // pending_payment, pending, approved, rejected
  stripeSessionId: text("stripe_session_id"),
  paymentStatus: text("payment_status").default("unpaid"), // unpaid, paid
  syncedToSheets: boolean("synced_to_sheets").default(false),
  confirmationSent: boolean("confirmation_sent").default(false),
  firebaseUid: text("firebase_uid"),
  createdAt: timestamp("created_at").defaultNow(),
  deletedAt: timestamp("deleted_at"),
});

// === SCHEMAS ===

export const insertCohortSchema = createInsertSchema(cohorts).omit({ 
  id: true, 
  occupiedSeats: true, 
  isFull: true 
});

export const insertRegistrationSchema = createInsertSchema(registrations).omit({ 
  id: true, 
  status: true, 
  stripeSessionId: true,
  paymentStatus: true,
  syncedToSheets: true,
  confirmationSent: true,
  firebaseUid: true,
  createdAt: true,
  deletedAt: true,
});

// === EXPLICIT TYPES ===

export type Cohort = typeof cohorts.$inferSelect;
export type InsertCohort = z.infer<typeof insertCohortSchema>;

export type Registration = typeof registrations.$inferSelect;
export type InsertRegistration = z.infer<typeof insertRegistrationSchema>;

// Request types
export type CreateRegistrationRequest = InsertRegistration;

// Response types
export type CohortResponse = Cohort;
export type RegistrationResponse = Registration;
