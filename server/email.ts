import nodemailer from "nodemailer";

const SMTP_HOST = process.env.SMTP_HOST;
const SMTP_PORT = parseInt(process.env.SMTP_PORT || "587");
const SMTP_USER = process.env.SMTP_USER;
const SMTP_PASS = process.env.SMTP_PASS;
const FROM_EMAIL = process.env.FROM_EMAIL || SMTP_USER || "noreply@walletedatl.com";
const FROM_NAME = process.env.FROM_NAME || "Walleted ATL";

function getBaseUrl() {
  if (process.env.REPLIT_DEPLOYMENT_URL) return `https://${process.env.REPLIT_DEPLOYMENT_URL}`;
  if (process.env.REPLIT_DEV_DOMAIN) return `https://${process.env.REPLIT_DEV_DOMAIN}`;
  return "https://walletedatl.com";
}

let transporter: nodemailer.Transporter | null = null;

function getTransporter() {
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    console.warn("Email not configured: Missing SMTP_HOST, SMTP_USER, or SMTP_PASS environment variables");
    return null;
  }
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_PORT === 465,
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },
    });
  }
  return transporter;
}

export async function sendRegistrationConfirmation(registration: {
  firstName: string;
  lastName: string;
  email: string;
  businessName: string;
  category: string;
  cohortName: string;
}) {
  const transport = getTransporter();
  if (!transport) {
    console.log("Email skipped (not configured): Would have sent confirmation to", registration.email);
    return false;
  }

  const baseUrl = getBaseUrl();
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
</head>
<body style="margin:0;padding:0;background-color:#0a0a0a;font-family:'Helvetica Neue',Arial,sans-serif;">
  <div style="max-width:600px;margin:0 auto;padding:40px 20px;">
    <div style="text-align:center;margin-bottom:32px;">
      <h1 style="color:#FFD700;font-size:28px;font-weight:bold;margin:0;letter-spacing:-1px;">
        WALLETED <span style="color:#FFD700;">ATL</span>
      </h1>
    </div>

    <div style="background-color:#1a1a1a;border:1px solid rgba(255,255,255,0.1);border-radius:16px;padding:32px;margin-bottom:24px;">
      <div style="text-align:center;margin-bottom:24px;">
        <div style="display:inline-block;width:64px;height:64px;background-color:#FFD700;border-radius:50%;line-height:64px;text-align:center;">
          <span style="font-size:32px;color:#000;">&#10003;</span>
        </div>
      </div>

      <h2 style="color:#ffffff;font-size:24px;text-align:center;margin:0 0 8px;">Application Received!</h2>
      <p style="color:#FFD700;text-align:center;font-weight:bold;font-size:16px;margin:0 0 24px;">Payment of $25 confirmed</p>

      <p style="color:#a0a0a0;font-size:15px;line-height:1.6;margin:0 0 24px;">
        Hey ${registration.firstName}, thank you for applying to <strong style="color:#fff;">Walleted ATL</strong>! 
        We've received your application and payment. Here's a summary of what we have on file:
      </p>

      <div style="background-color:#0a0a0a;border:1px solid rgba(255,255,255,0.05);border-radius:12px;padding:20px;margin-bottom:24px;">
        <table style="width:100%;border-collapse:collapse;">
          <tr>
            <td style="color:#a0a0a0;font-size:13px;padding:6px 0;vertical-align:top;">Name</td>
            <td style="color:#ffffff;font-size:13px;padding:6px 0;text-align:right;">${registration.firstName} ${registration.lastName}</td>
          </tr>
          <tr>
            <td style="color:#a0a0a0;font-size:13px;padding:6px 0;vertical-align:top;">Business</td>
            <td style="color:#ffffff;font-size:13px;padding:6px 0;text-align:right;">${registration.businessName}</td>
          </tr>
          <tr>
            <td style="color:#a0a0a0;font-size:13px;padding:6px 0;vertical-align:top;">Category</td>
            <td style="color:#ffffff;font-size:13px;padding:6px 0;text-align:right;">${registration.category}</td>
          </tr>
          <tr>
            <td style="color:#a0a0a0;font-size:13px;padding:6px 0;vertical-align:top;">Cohort</td>
            <td style="color:#FFD700;font-size:13px;padding:6px 0;text-align:right;font-weight:bold;">${registration.cohortName}</td>
          </tr>
        </table>
      </div>

      <h3 style="color:#ffffff;font-size:16px;margin:0 0 12px;">Next Steps</h3>
      <div style="margin-bottom:24px;">
        <div style="display:flex;align-items:flex-start;margin-bottom:8px;">
          <span style="color:#FFD700;font-weight:bold;margin-right:8px;min-width:20px;">1.</span>
          <span style="color:#a0a0a0;font-size:14px;"><a href="https://discord.gg/Qpt3xtnj" style="color:#FFD700;text-decoration:underline;">Join the Discord channel</a></span>
        </div>
        <div style="display:flex;align-items:flex-start;margin-bottom:8px;">
          <span style="color:#FFD700;font-weight:bold;margin-right:8px;min-width:20px;">2.</span>
          <span style="color:#a0a0a0;font-size:14px;"><a href="${baseUrl}/dashboard" style="color:#FFD700;text-decoration:underline;">Create your account</a></span>
        </div>
        <div style="display:flex;align-items:flex-start;">
          <span style="color:#FFD700;font-weight:bold;margin-right:8px;min-width:20px;">3.</span>
          <span style="color:#a0a0a0;font-size:14px;">Review the Curriculum</span>
        </div>
      </div>

      <div style="text-align:center;margin-top:32px;padding-top:24px;border-top:1px solid rgba(255,255,255,0.05);">
        <p style="color:#a0a0a0;font-size:13px;margin:0 0 16px;">
          Create an account to track your application status and manage your profile.
        </p>
        <a href="${baseUrl}/dashboard" style="display:inline-block;background-color:#FFD700;color:#000;text-decoration:none;font-weight:bold;font-size:14px;padding:12px 32px;border-radius:999px;">
          Create Your Account
        </a>
      </div>
    </div>

    <div style="text-align:center;">
      <p style="color:#666;font-size:12px;margin:0;">
        Presented by <span style="color:#FFD700;">Ready Set Versus</span> & <span style="color:#FF8C00;">Guala</span>
      </p>
      <p style="color:#444;font-size:11px;margin:8px 0 0;">
        Atlanta, GA &bull; walletedatl.com
      </p>
    </div>
  </div>
</body>
</html>
  `.trim();

  try {
    await transport.sendMail({
      from: `"${FROM_NAME}" <${FROM_EMAIL}>`,
      to: registration.email,
      subject: `Application Confirmed - ${registration.cohortName} | Walleted ATL`,
      html,
    });
    console.log("Confirmation email sent to", registration.email);
    return true;
  } catch (err) {
    console.error("Failed to send confirmation email:", err);
    return false;
  }
}
