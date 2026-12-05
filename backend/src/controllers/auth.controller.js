const authService = require('../services/auth.service');
const googleAuth = require('../services/googleAuth.service');
const env = require('../config/env');
const google = require('../config/google');
const { setAuthCookie, clearAuthCookie } = require('../middleware/auth.middleware');
const { sendSuccess } = require('../utils/apiResponse');

const FLOW_COOKIE = 'ncs_oauth';
const flowCookieOptions = () => ({
  httpOnly: true,
  secure: env.isProduction,
  // 'lax' is sent on the top-level GET redirect back from Google, and nowhere cross-site else.
  sameSite: 'lax',
  path: '/api/auth/google',
});

async function register(req, res) {
  const user = await authService.register(req.valid.body);
  setAuthCookie(res, user.id);
  sendSuccess(res, { status: 201, message: 'Account created.', data: { user } });
}

async function login(req, res) {
  const user = await authService.login(req.valid.body);
  setAuthCookie(res, user.id);
  sendSuccess(res, { message: 'Logged in.', data: { user } });
}

function logout(req, res) {
  clearAuthCookie(res);
  sendSuccess(res, { message: 'Logged out.' });
}

function me(req, res) {
  sendSuccess(res, { data: { user: req.user } });
}

async function deleteAccount(req, res) {
  await authService.deleteAccount(req.user.id, req.valid.body);
  clearAuthCookie(res);
  sendSuccess(res, { message: 'Your account and all associated data have been deleted.' });
}

const toFrontend = (pathWithQuery) => `${google.frontendOrigin}${pathWithQuery}`;

/** GET /auth/google: send the browser to Google's account chooser. */
function googleStart(req, res) {
  try {
    const { url, flowToken, maxAgeMs } = googleAuth.startFlow({ next: req.query.next });
    res.cookie(FLOW_COOKIE, flowToken, { ...flowCookieOptions(), maxAge: maxAgeMs });
    res.redirect(302, url);
  } catch (err) {
    const code = err instanceof googleAuth.GoogleAuthError ? err.code : 'google_failed';
    res.redirect(302, toFrontend(`/login?error=${code}`));
  }
}

/** GET /auth/google/callback: Google sends the browser back here with ?code&state. */
async function googleCallback(req, res) {
  const { code, state, error } = req.query;
  const flowToken = req.cookies?.[FLOW_COOKIE];
  res.clearCookie(FLOW_COOKIE, flowCookieOptions()); // one use only, success or not

  try {
    const { user, next } = await googleAuth.finishFlow({
      code: typeof code === 'string' ? code : undefined,
      state: typeof state === 'string' ? state : undefined,
      error: typeof error === 'string' ? error : undefined,
      flowToken,
    });
    setAuthCookie(res, user.id);
    res.redirect(302, toFrontend(next));
  } catch (err) {
    const known = err instanceof googleAuth.GoogleAuthError;
    // Log the reason only; never the code, tokens or claims.
    console.warn(`[google] sign-in failed: ${known ? `${err.code} (${err.message})` : err?.message}`);
    res.redirect(302, toFrontend(`/login?error=${known ? err.code : 'google_failed'}`));
  }
}

module.exports = { register, login, logout, me, deleteAccount, googleStart, googleCallback };
