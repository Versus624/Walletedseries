import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import { curriculum, getSectionById } from "@shared/curriculum";
import { appendRegistrationToSheet } from "./lib/google-sheets";
import { getUncachableStripeClient, getStripePublishableKey } from "./stripeClient";
import admin from "firebase-admin";
import { sendRegistrationConfirmation } from "./email";

const GOOGLE_SHEET_ID = process.env.GOOGLE_SHEET_ID;

const ADMIN_EMAILS = (process.env.ADMIN_EMAILS || '').split(',').map(e => e.trim().toLowerCase()).filter(Boolean);

if (!admin.apps.length) {
  try {
    admin.initializeApp({
      credential: admin.credential.applicationDefault(),
      projectId: process.env.VITE_FIREBASE_PROJECT_ID,
    });
  } catch {
    admin.initializeApp({
      projectId: process.env.VITE_FIREBASE_PROJECT_ID,
    });
  }
}

async function verifyAdmin(req: any, res: any): Promise<boolean> {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({ message: 'Unauthorized' });
    return false;
  }
  try {
    const token = authHeader.split('Bearer ')[1];
    const decoded = await admin.auth().verifyIdToken(token);
    if (ADMIN_EMAILS.length > 0 && !ADMIN_EMAILS.includes(decoded.email?.toLowerCase() || '')) {
      res.status(403).json({ message: 'Access denied' });
      return false;
    }
    return true;
  } catch {
    res.status(401).json({ message: 'Invalid token' });
    return false;
  }
}

async function verifyUser(req: any, res: any): Promise<admin.auth.DecodedIdToken | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader?.startsWith('Bearer ')) {
    res.status(401).json({ message: 'Unauthorized' });
    return null;
  }
  try {
    const token = authHeader.split('Bearer ')[1];
    const decoded = await admin.auth().verifyIdToken(token);
    return decoded;
  } catch {
    res.status(401).json({ message: 'Invalid token' });
    return null;
  }
}

function isAdminEmail(email: string): boolean {
  return ADMIN_EMAILS.length > 0 && ADMIN_EMAILS.includes(email.toLowerCase());
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  
  app.get(api.cohorts.list.path, async (req, res) => {
    const cohorts = await storage.getCohorts();
    res.json(cohorts);
  });

  app.get(api.cohorts.get.path, async (req, res) => {
    const cohort = await storage.getCohort(Number(req.params.id));
    if (!cohort) {
      return res.status(404).json({ message: 'Cohort not found' });
    }
    res.json(cohort);
  });

  app.get('/api/stripe/publishable-key', async (req, res) => {
    try {
      const key = await getStripePublishableKey();
      res.json({ publishableKey: key });
    } catch (error) {
      res.status(500).json({ message: 'Failed to get Stripe config' });
    }
  });

  app.post(api.registrations.create.path, async (req, res) => {
    try {
      const input = api.registrations.create.input.parse(req.body);
      
      const cohort = await storage.getCohort(input.cohortId);
      if (!cohort) {
        return res.status(404).json({ message: "Cohort not found" });
      }
      
      if (cohort.isFull) {
        return res.status(409).json({ message: "This cohort is already full." });
      }

      const registration = await storage.createRegistration(input);
      await storage.updateRegistrationPayment(registration.id, '', 'unpaid', 'pending_payment');

      const stripe = await getUncachableStripeClient();
      const baseUrl = `https://${req.get('host')}`;

      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [{
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'Walleted ATL Application Fee',
              description: `Application fee for ${cohort.name} cohort`,
            },
            unit_amount: 2500,
          },
          quantity: 1,
        }],
        mode: 'payment',
        success_url: `${baseUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${baseUrl}/apply?cancelled=true`,
        customer_email: input.email,
        metadata: {
          registrationId: registration.id.toString(),
          cohortId: input.cohortId.toString(),
        },
      });

      await storage.updateRegistrationPayment(registration.id, session.id, 'unpaid', 'pending_payment');

      res.status(201).json({ 
        registration,
        checkoutUrl: session.url,
      });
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

  app.post('/api/donate', async (req, res) => {
    try {
      const { amount, email } = req.body;
      const donationAmount = Math.round(Number(amount) * 100);
      if (!donationAmount || donationAmount < 100) {
        return res.status(400).json({ message: 'Minimum donation is $1.00' });
      }

      const stripe = await getUncachableStripeClient();
      const baseUrl = `https://${req.get('host')}`;

      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [{
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'Walleted ATL Donation',
              description: 'Supporting workshops, vendor grants, sponsorships & materials',
            },
            unit_amount: donationAmount,
          },
          quantity: 1,
        }],
        mode: 'payment',
        success_url: `${baseUrl}/?donated=true`,
        cancel_url: `${baseUrl}/?donated=cancelled`,
        ...(email ? { customer_email: email } : {}),
        metadata: {
          type: 'donation',
        },
      });

      res.json({ checkoutUrl: session.url });
    } catch (err: any) {
      console.error('Donation checkout error:', err);
      res.status(500).json({ message: 'Failed to create donation checkout' });
    }
  });

  app.get('/api/payment/verify', async (req, res) => {
    try {
      const sessionId = req.query.session_id as string;
      if (!sessionId) {
        return res.status(400).json({ message: 'Missing session_id' });
      }

      const stripe = await getUncachableStripeClient();
      const session = await stripe.checkout.sessions.retrieve(sessionId);
      const registrationId = parseInt(session.metadata?.registrationId || '0');

      if (!registrationId) {
        return res.status(400).json({ message: 'Invalid session' });
      }

      const registration = await storage.getRegistration(registrationId);
      if (!registration) {
        return res.status(404).json({ message: 'Registration not found' });
      }

      if (registration.stripeSessionId && registration.stripeSessionId !== sessionId) {
        return res.status(403).json({ message: 'Session mismatch' });
      }

      if (session.payment_status === 'paid' && registration.paymentStatus !== 'paid') {
        await storage.updateRegistrationPayment(registrationId, sessionId, 'paid', 'pending');
        await storage.incrementCohortOccupiedSeats(registration.cohortId);

        const cohortForEmail = await storage.getCohort(registration.cohortId);

        try {
          const emailSent = await storage.markConfirmationSentIfNeeded(registrationId);
          if (emailSent) {
            await sendRegistrationConfirmation({
              firstName: registration.firstName,
              lastName: registration.lastName,
              email: registration.email,
              businessName: registration.businessName,
              category: registration.category,
              cohortName: cohortForEmail?.name || `Cohort #${registration.cohortId}`,
            });
          }
        } catch (e) {
          console.error("Confirmation email failed:", e);
        }

        if (GOOGLE_SHEET_ID) {
          try {
            const updatedReg = await storage.getRegistration(registrationId);
            if (updatedReg) {
              const synced = await appendRegistrationToSheet(GOOGLE_SHEET_ID, updatedReg);
              if (synced) {
                await storage.updateRegistrationSyncStatus(registrationId, true);
              }
            }
          } catch (e) {
            console.error("Background Google Sheet sync failed:", e);
          }
        }
      }

      return res.json({ status: registration.paymentStatus === 'paid' ? 'paid' : session.payment_status });
    } catch (err) {
      console.error('Payment verification error:', err);
      return res.status(500).json({ message: 'Payment verification failed' });
    }
  });

  app.get('/api/admin/registrations', async (req, res) => {
    if (!(await verifyAdmin(req, res))) return;
    const allRegistrations = await storage.getRegistrations();
    const allCohorts = await storage.getCohorts();
    res.json({ registrations: allRegistrations, cohorts: allCohorts });
  });

  app.get('/api/admin/trash', async (req, res) => {
    if (!(await verifyAdmin(req, res))) return;
    const trashed = await storage.getTrashedRegistrations();
    const allCohorts = await storage.getCohorts();
    res.json({ registrations: trashed, cohorts: allCohorts });
  });

  app.post('/api/admin/registrations/:id/trash', async (req, res) => {
    if (!(await verifyAdmin(req, res))) return;
    const id = parseInt(req.params.id);
    const reg = await storage.getRegistration(id);
    if (!reg) return res.status(404).json({ message: 'Registration not found' });
    await storage.softDeleteRegistration(id);
    res.json({ message: 'Moved to trash' });
  });

  app.post('/api/admin/registrations/:id/restore', async (req, res) => {
    if (!(await verifyAdmin(req, res))) return;
    const id = parseInt(req.params.id);
    const reg = await storage.getRegistration(id);
    if (!reg) return res.status(404).json({ message: 'Registration not found' });
    await storage.restoreRegistration(id);
    res.json({ message: 'Restored from trash' });
  });

  app.get('/api/user/me', async (req, res) => {
    const decoded = await verifyUser(req, res);
    if (!decoded) return;
    const email = decoded.email || '';

    if (email) {
      const linked = await storage.linkRegistrationsByEmail(email, decoded.uid);
      if (linked > 0) {
        console.log(`Linked ${linked} registration(s) to account ${email}`);
      }
    }

    res.json({
      uid: decoded.uid,
      email,
      isAdmin: isAdminEmail(email),
    });
  });

  app.get('/api/user/registrations', async (req, res) => {
    const decoded = await verifyUser(req, res);
    if (!decoded) return;
    const email = decoded.email;
    if (!email) {
      return res.status(400).json({ message: 'No email associated with account' });
    }
    const userRegistrations = await storage.getRegistrationsByEmail(email);
    const allCohorts = await storage.getCohorts();
    res.json({ registrations: userRegistrations, cohorts: allCohorts });
  });

  app.post('/api/user/registrations', async (req, res) => {
    const decoded = await verifyUser(req, res);
    if (!decoded) return;

    try {
      const body = { ...req.body };
      if (decoded.email) {
        body.email = decoded.email;
      }
      const input = api.registrations.create.input.parse(body);

      const cohort = await storage.getCohort(input.cohortId);
      if (!cohort) {
        return res.status(404).json({ message: "Cohort not found" });
      }
      if (cohort.isFull) {
        return res.status(409).json({ message: "This cohort is already full." });
      }

      const registration = await storage.createRegistration(input);
      await storage.updateRegistrationFirebaseUid(registration.id, decoded.uid);
      await storage.updateRegistrationPayment(registration.id, '', 'unpaid', 'pending_payment');

      const stripe = await getUncachableStripeClient();
      const baseUrl = `https://${req.get('host')}`;

      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [{
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'Walleted ATL Application Fee',
              description: `Application fee for ${cohort.name} cohort`,
            },
            unit_amount: 2500,
          },
          quantity: 1,
        }],
        mode: 'payment',
        success_url: `${baseUrl}/success?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${baseUrl}/dashboard?cancelled=true`,
        customer_email: input.email,
        metadata: {
          registrationId: registration.id.toString(),
          cohortId: input.cohortId.toString(),
        },
      });

      await storage.updateRegistrationPayment(registration.id, session.id, 'unpaid', 'pending_payment');

      res.status(201).json({
        registration,
        checkoutUrl: session.url,
      });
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

  app.patch('/api/user/registrations/:id/images', async (req, res) => {
    const decoded = await verifyUser(req, res);
    if (!decoded) return;
    const regId = parseInt(req.params.id);
    const reg = await storage.getRegistration(regId);
    if (!reg) return res.status(404).json({ message: 'Registration not found' });
    if (reg.firebaseUid !== decoded.uid) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    const schema = z.object({
      headshotUrl: z.string().nullable().optional(),
      businessLogoUrl: z.string().nullable().optional(),
    });
    const input = schema.parse(req.body);
    await storage.updateRegistrationImages(
      regId,
      input.headshotUrl !== undefined ? input.headshotUrl : reg.headshotUrl,
      input.businessLogoUrl !== undefined ? input.businessLogoUrl : reg.businessLogoUrl,
    );
    const updated = await storage.getRegistration(regId);
    res.json(updated);
  });

  // === Curriculum (public) ===
  app.get('/api/curriculum', (_req, res) => {
    res.json(curriculum);
  });

  // === User Submissions ===
  app.get('/api/user/submissions', async (req, res) => {
    const decoded = await verifyUser(req, res);
    if (!decoded) return;
    const subs = await storage.getSubmissionsByUser(decoded.uid);
    res.json(subs);
  });

  app.post('/api/user/submissions', async (req, res) => {
    const decoded = await verifyUser(req, res);
    if (!decoded) return;

    try {
      const schema = z.object({
        sectionId: z.string(),
        cohortId: z.number(),
        registrationId: z.number(),
        submissionType: z.enum(['link', 'text']),
        content: z.string().min(1),
      });
      const input = schema.parse(req.body);

      const section = getSectionById(input.sectionId);
      if (!section || !section.requiresSubmission) {
        return res.status(400).json({ message: 'This section does not accept submissions' });
      }

      const reg = await storage.getRegistration(input.registrationId);
      if (!reg || reg.firebaseUid !== decoded.uid) {
        return res.status(403).json({ message: 'Not authorized for this registration' });
      }

      const submission = await storage.createSubmission({
        sectionId: input.sectionId,
        cohortId: reg.cohortId,
        registrationId: input.registrationId,
        firebaseUid: decoded.uid,
        email: decoded.email || reg.email,
        submissionType: input.submissionType,
        content: input.content,
      });

      res.status(201).json(submission);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  // === Comments (user + admin) ===
  app.get('/api/submissions/:submissionId/comments', async (req, res) => {
    const decoded = await verifyUser(req, res);
    if (!decoded) return;
    const submissionId = parseInt(req.params.submissionId);
    const submission = await storage.getSubmissionById(submissionId);
    if (!submission) {
      return res.status(404).json({ message: 'Submission not found' });
    }
    if (submission.firebaseUid !== decoded.uid && !isAdminEmail(decoded.email || '')) {
      return res.status(403).json({ message: 'Not authorized to view these comments' });
    }
    const comments = await storage.getCommentsBySubmission(submissionId);
    res.json(comments);
  });

  app.post('/api/submissions/:submissionId/comments', async (req, res) => {
    const decoded = await verifyUser(req, res);
    if (!decoded) return;

    try {
      const submissionId = parseInt(req.params.submissionId);
      const submission = await storage.getSubmissionById(submissionId);
      if (!submission) {
        return res.status(404).json({ message: 'Submission not found' });
      }
      if (submission.firebaseUid !== decoded.uid && !isAdminEmail(decoded.email || '')) {
        return res.status(403).json({ message: 'Not authorized to comment on this submission' });
      }
      const schema = z.object({
        content: z.string().min(1),
      });
      const input = schema.parse(req.body);
      const email = decoded.email || '';

      const comment = await storage.createComment({
        submissionId,
        firebaseUid: decoded.uid,
        authorName: decoded.name || email.split('@')[0] || 'User',
        authorEmail: email,
        isAdmin: isAdminEmail(email),
        content: input.content,
      });

      res.status(201).json(comment);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  // === Admin Submissions ===
  app.get('/api/admin/accounts', async (req, res) => {
    if (!await verifyAdmin(req, res)) return;
    try {
      const accounts: any[] = [];
      let nextPageToken: string | undefined;
      do {
        const listResult = await admin.auth().listUsers(1000, nextPageToken);
        for (const userRecord of listResult.users) {
          accounts.push({
            uid: userRecord.uid,
            email: userRecord.email || null,
            displayName: userRecord.displayName || null,
            photoURL: userRecord.photoURL || null,
            provider: userRecord.providerData?.[0]?.providerId || 'unknown',
            createdAt: userRecord.metadata.creationTime || null,
            lastSignIn: userRecord.metadata.lastSignInTime || null,
            disabled: userRecord.disabled,
          });
        }
        nextPageToken = listResult.pageToken;
      } while (nextPageToken);

      const allRegistrations = await storage.getRegistrations();
      const registrationsByEmail = new Map<string, any[]>();
      for (const reg of allRegistrations) {
        const email = reg.email?.toLowerCase();
        if (email) {
          if (!registrationsByEmail.has(email)) registrationsByEmail.set(email, []);
          registrationsByEmail.get(email)!.push(reg);
        }
      }

      const enriched = accounts.map(acc => ({
        ...acc,
        registrations: acc.email ? (registrationsByEmail.get(acc.email.toLowerCase()) || []) : [],
      }));

      res.json(enriched);
    } catch (err: any) {
      console.error('Error listing accounts:', err);
      res.status(500).json({ message: 'Failed to list accounts' });
    }
  });

  app.get('/api/admin/submissions/:cohortId', async (req, res) => {
    if (!await verifyAdmin(req, res)) return;
    const cohortId = parseInt(req.params.cohortId);
    const subs = await storage.getSubmissionsByCohort(cohortId);
    res.json(subs);
  });

  app.patch('/api/admin/submissions/:id/status', async (req, res) => {
    if (!await verifyAdmin(req, res)) return;
    const id = parseInt(req.params.id);
    const schema = z.object({ status: z.enum(['submitted', 'reviewed', 'approved', 'needs_revision']) });
    const { status } = schema.parse(req.body);
    await storage.updateSubmissionStatus(id, status);
    res.json({ message: 'Status updated' });
  });

  app.post('/api/admin/test-registration', async (req, res) => {
    const decoded = await verifyUser(req, res);
    if (!decoded) return;
    if (!isAdminEmail(decoded.email || '')) {
      return res.status(403).json({ message: 'Admin only' });
    }

    try {
      const cohorts = await storage.getCohorts();
      const cohort = cohorts[0];
      if (!cohort) {
        return res.status(400).json({ message: 'No cohorts available' });
      }

      const email = decoded.email || 'admin@test.com';
      const reg = await storage.createRegistration({
        cohortId: cohort.id,
        businessName: "Test Vendor Co.",
        firstName: "Test",
        lastName: "Cohortee",
        email,
        phone: "(404) 555-0199",
        location: "Atlanta, GA",
        website: "https://testvendor.example.com",
        category: "retail",
        hasIphone: true,
        iphoneModel: "iPhone 15 Pro",
        comfortableWithPayments: "Yes",
        hasLlc: "Yes",
        llcState: "Georgia",
        hasEin: "Yes",
        operatingTime: "1-2 years",
        acceptsDigitalPayments: "Yes",
        paymentMethods: "Apple Pay, Cash App, Venmo",
        hasBankAccount: true,
        willingKyc: true,
        marketAvailability: "Weekends",
        productsToSell: "Handmade jewelry and accessories",
        priceRange: "$15-$75",
        hasSoldBefore: true,
        goals: "Learn professional payment systems and grow my customer base",
        successVision: "Operating a fully digital storefront with in-person pop-ups",
        willingToAttend: true,
        communicationPref: "Email",
        consentUpdates: true,
        accommodations: "None",
      });

      await storage.updateRegistrationPayment(reg.id, 'test_session_admin', 'paid', 'paid');
      await storage.updateRegistrationFirebaseUid(reg.id, decoded.uid);

      res.status(201).json({ message: 'Test registration created', registrationId: reg.id });
    } catch (err: any) {
      console.error('Error creating test registration:', err);
      res.status(500).json({ message: 'Failed to create test registration' });
    }
  });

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
