// The signature proof is temporary and scoped to this tab and Leyra account.
const key = 'leyra.uid-verification.v1';
let memory;

function stored() {
  try {
    const value = sessionStorage.getItem(key);
    return value ? JSON.parse(value) : memory;
  } catch {
    return memory;
  }
}

export function forgetVerification(expected) {
  if (expected) {
    const current = stored();
    if (!current || ['owner', 'uid', 'code', 'deadline'].some(field => expected[field] !== current[field])) return;
  }
  memory = undefined;
  try { sessionStorage.removeItem(key); } catch { /* Storage can be blocked. */ }
}

export function saveVerification(attempt) {
  memory = attempt;
  try { sessionStorage.setItem(key, JSON.stringify(attempt)); } catch { /* Same-page fallback. */ }
}

export function readVerification(owner, now = Date.now()) {
  if (!owner) return undefined;
  const attempt = stored();
  if (!attempt) return undefined;
  if (attempt.owner !== owner || !/^[0-9]{9,10}$/.test(attempt.uid)
      || typeof attempt.code !== 'string' || !attempt.code
      || !Number.isFinite(attempt.deadline) || attempt.deadline <= now) {
    forgetVerification();
    return undefined;
  }
  return attempt;
}
