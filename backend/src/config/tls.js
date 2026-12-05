// Trust the operating system's certificate store as well as Node's bundled list.
//
// Why: antivirus HTTPS scanning (e.g. AVG/Avast Web Shield) and corporate proxies re-sign HTTPS
// traffic with their own root certificate, which they install in the OS store. Browsers trust it;
// Node, by default, does not, so outgoing calls (e.g. Google's OAuth token endpoint) fail with
// UNABLE_TO_VERIFY_LEAF_SIGNATURE. Adding the system store gives the API the same trust as the
// user's browser. Must run before any outgoing HTTPS request.
//
// Needs Node 22.19+ / 24.5+ (tls.setDefaultCACertificates). On older Node it does nothing; use
// `node --use-system-ca` or NODE_EXTRA_CA_CERTS there instead.
const tls = require('node:tls');

function trustSystemCertificates() {
  if (typeof tls.getCACertificates !== 'function' || typeof tls.setDefaultCACertificates !== 'function') return;
  try {
    // 'default' = Node's bundled roots + NODE_EXTRA_CA_CERTS (+ system, if --use-system-ca is set).
    const certs = new Set([...tls.getCACertificates('default'), ...tls.getCACertificates('system')]);
    tls.setDefaultCACertificates([...certs]);
  } catch (err) {
    console.warn(`[tls] Could not add the system certificate store: ${err.message}`);
  }
}

trustSystemCertificates();
