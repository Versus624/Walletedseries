import { google } from 'googleapis';

let connectionSettings: any;

async function getAccessToken() {
  if (connectionSettings && connectionSettings.settings.expires_at && new Date(connectionSettings.settings.expires_at).getTime() > Date.now()) {
    return connectionSettings.settings.access_token;
  }
  
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME
  const xReplitToken = process.env.REPL_IDENTITY 
    ? 'repl ' + process.env.REPL_IDENTITY 
    : process.env.WEB_REPL_RENEWAL 
    ? 'depl ' + process.env.WEB_REPL_RENEWAL 
    : null;

  if (!xReplitToken) {
    // If running locally without Replit context, this might fail or need a mock.
    // For now, we assume we are in the Replit environment where this is available.
    console.warn('X_REPLIT_TOKEN not found for repl/depl. Google Sheets integration may not work.');
    return null;
  }

  try {
    connectionSettings = await fetch(
      'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=google-sheet',
      {
        headers: {
          'Accept': 'application/json',
          'X_REPLIT_TOKEN': xReplitToken
        }
      }
    ).then(res => res.json()).then(data => data.items?.[0]);

    const accessToken = connectionSettings?.settings?.access_token || connectionSettings.settings?.oauth?.credentials?.access_token;

    if (!connectionSettings || !accessToken) {
      throw new Error('Google Sheet not connected');
    }
    return accessToken;
  } catch (error) {
    console.error("Failed to fetch Google Sheets access token:", error);
    return null;
  }
}

// WARNING: Never cache this client.
// Access tokens expire, so a new client must be created each time.
// Always call this function again to get a fresh client.
export async function getUncachableGoogleSheetClient() {
  const accessToken = await getAccessToken();

  if (!accessToken) {
    throw new Error("Could not retrieve access token for Google Sheets");
  }

  const oauth2Client = new google.auth.OAuth2();
  oauth2Client.setCredentials({
    access_token: accessToken
  });

  return google.sheets({ version: 'v4', auth: oauth2Client });
}

export async function appendRegistrationToSheet(spreadsheetId: string, registration: any) {
  try {
    const sheets = await getUncachableGoogleSheetClient();
    
    // Map registration object to a row array based on the form sections
    const row = [
        registration.createdAt,
        registration.status,
        registration.businessName,
        registration.firstName,
        registration.lastName,
        registration.email,
        registration.phone,
        registration.location,
        registration.website || "",
        registration.category,
        registration.hasIphone ? "Yes" : "No",
        registration.iphoneModel,
        registration.comfortableWithPayments,
        registration.hasLlc,
        registration.llcState || "",
        registration.hasEin,
        registration.operatingTime,
        registration.acceptsDigitalPayments,
        registration.paymentMethods,
        registration.hasBankAccount ? "Yes" : "No",
        registration.willingKyc ? "Yes" : "No",
        registration.marketAvailability,
        registration.productsToSell,
        registration.priceRange,
        registration.hasSoldBefore ? "Yes" : "No",
        registration.goals,
        registration.successVision,
        registration.willingToAttend ? "Yes" : "No",
        registration.communicationPref,
        registration.consentUpdates ? "Yes" : "No",
        registration.accommodations || ""
    ];

    await sheets.spreadsheets.values.append({
      spreadsheetId,
      range: 'A1', // Appends to the first sheet
      valueInputOption: 'USER_ENTERED',
      requestBody: {
        values: [row],
      },
    });
    
    return true;
  } catch (error) {
    console.error("Error appending to Google Sheet:", error);
    return false;
  }
}
