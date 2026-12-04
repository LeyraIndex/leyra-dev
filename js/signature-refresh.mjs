import { readVerification, saveVerification } from './uid-verification.mjs?v=20261203.uid-resume1';

const offsets = [600000, 1200000, 1780000];

export function signatureCheckPlan(attempt, now = Date.now()) {
  if (!attempt || attempt.deadline <= now) return null;
  const start = attempt.createdAt ?? attempt.deadline - 1800000;
  let next;
  for (let slot = (attempt.checkSlot ?? -1) + 1; slot < offsets.length; slot++) {
    const at = start + offsets[slot];
    if (at >= attempt.deadline) break;
    if (at <= now || !next) next = { slot, at };
    if (at > now) break;
  }
  return next ?? null;
}

export function sameVerification(a, b) {
  return Boolean(a && b && a.owner === b.owner && a.uid === b.uid && a.code === b.code && a.deadline === b.deadline);
}

export function notifySignatureRefresh() {
  window.dispatchEvent(new Event('leyra:signature-refresh'));
}

export function watchVerificationRefresh(getAccount) {
  let timer;
  let inFlight = false;
  function schedule() {
    clearTimeout(timer);
    if (inFlight) return;
    const owner = getAccount()?.currentUser();
    const next = signatureCheckPlan(readVerification(owner));
    if (next) timer = setTimeout(run, Math.max(0, next.at - Date.now()));
  }

  async function run() {
    if (inFlight) return;
    const account = getAccount();
    const owner = account?.currentUser();
    const current = readVerification(owner);
    const next = signatureCheckPlan(current);
    if (!next || next.at > Date.now()) { schedule(); return; }
    inFlight = true;
    saveVerification({ ...current, checkSlot: next.slot, checkResult: 'checking' });
    notifySignatureRefresh();
    let result = 'failed';
    try {
      const response = await account.privacyRequest('check-signature', {
        uid: current.uid, code: current.code, slot: next.slot,
      }, owner);
      result = response.detected ? 'detected' : response.skipped ? 'skipped' : 'missing';
    } catch { /* Existing upstream and account limits still apply. */ }
    finally {
      if (account.currentUser() === owner) {
        const saved = readVerification(owner);
        if (sameVerification(saved, current)) {
          saveVerification({ ...saved, checkResult: result, checkedAt: Date.now() });
          notifySignatureRefresh();
        }
      }
      inFlight = false;
      schedule();
    }
  }

  window.addEventListener('leyra:signature-refresh', schedule);
  window.addEventListener('leyra:ownership', schedule);
  window.addEventListener('pageshow', schedule);
  document.addEventListener('visibilitychange', schedule);
  schedule();
}
