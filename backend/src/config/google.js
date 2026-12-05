// Google OAuth client configuration.
//
// Two ways to configure it (environment variables win):
//   1. GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET (use this on Railway).
//   2. The JSON file Google Cloud Console lets you download for a "Web application"
//      OAuth client, saved as backend/google-oauth-client.json (git-ignored), or at the
//      path in GOOGLE_OAUTH_CLIENT_FILE.
//
// The redirect URI must be registered on the client in Google Cloud Console. By default it is
// <first FRONTEND_URL>/api/auth/google/callback, because the browser reaches this API through
// the Next.js /api proxy. Override with GOOGLE_REDIRECT_URI.
const fs = require('node:fs');
const path = require('node:path');
const env = require('./env');

const backendRoot = path.join(__dirname, '..', '..');

function readClientFile() {
  const file = path.resolve(backendRoot, process.env.GOOGLE_OAUTH_CLIENT_FILE || 'google-oauth-client.json');
  if (!fs.existsSync(file)) return {};
  try {
    const json = JSON.parse(fs.readFileSync(file, 'utf8'));
    if (json.installed && !json.web) {
      console.warn('[google] The OAuth client file is for a desktop app. Create a "Web application" client instead.');
    }
    const client = json.web || json.installed || {};
    return { clientId: client.client_id, clientSecret: client.client_secret };
  } catch (err) {
    console.warn(`[google] Could not read ${path.basename(file)}: ${err.message}`);
    return {};
  }
}

const fromFile = readClientFile();
const clientId = (process.env.GOOGLE_CLIENT_ID || fromFile.clientId || '').trim();
const clientSecret = (process.env.GOOGLE_CLIENT_SECRET || fromFile.clientSecret || '').trim();
const redirectUri = (process.env.GOOGLE_REDIRECT_URI || `${env.allowedOrigins[0]}/api/auth/google/callback`).trim();

let frontendOrigin;
try {
  frontendOrigin = new URL(redirectUri).origin;
} catch {
  console.error(`[google] GOOGLE_REDIRECT_URI is not a valid URL: ${redirectUri}`);
  process.exit(1);
}

const google = {
  enabled: Boolean(clientId && clientSecret),
  clientId,
  clientSecret,
  redirectUri,
  // Where to send the browser after the callback: the site that owns the redirect URI.
  frontendOrigin,
};

if (env.NODE_ENV !== 'test') {
  console.log(google.enabled ? `[google] Sign-in enabled. Redirect URI: ${redirectUri}` : '[google] Sign-in disabled (no client ID/secret).');
}

module.exports = google;
