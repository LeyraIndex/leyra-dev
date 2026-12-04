import { escapeText } from './views.mjs?v=20261202.209';
import { connectPrivacy } from './account-privacy.mjs?v=20261204.leyra-dev-discord1';
import { userEditor, connectUserEditor, connectFeatured, connectFeaturedTeam } from './user-profile.mjs?v=20261204.progress-routes';

const categories = { appearance: 'Appearance', linked: 'Linked Accounts', privacy: 'Privacy', account: 'Account' };
const checkbox = (field, label, active, locked = false) => `<label class="account-checkbox${locked ? ' settings-locked' : ''}"><input type="checkbox" name="${field}"${active ? ' checked' : ''}${locked ? ' disabled' : ''}>${label}</label>`;
const settingsForm = (controls, locked = false) => `<form class="account-form" id="settings-form">${controls}
  <button class="button primary" type="submit"${locked ? ' disabled' : ''}>Save Changes</button><p role="status"></p></form>`;

export function profileSettingsPage(root, profile, request, setDirty, loadCharacters) {
  const team=profile.featuredTeam;
  root.innerHTML = `<div class="page-heading"><h1>Profile Settings</h1></div>
    <div class="profile-settings-sections">
      <section class="panel details settings-content"><h2>Profile</h2>${userEditor(profile)}</section>
      <section class="panel details profile-showcase-settings" id="featured-build-settings">
        <h2>Featured Builds</h2><p>Choose up to three public Build Cards. Manage visibility from Saved Builds.</p>
        <ol class="profile-edit-order"></ol>
        <div class="actions"><select aria-label="Public build"></select><button class="button" type="button" data-add>Add build</button></div>
        <button class="button primary" type="button" data-save>Save Featured Builds</button><p role="status"></p>
      </section>
      <section class="panel details profile-showcase-settings">
        <h2>Featured Team</h2><p>Choose four characters for your public profile.</p>
        <form class="account-form" id="featured-team-form">
          <label>Team name (optional)<input name="name" maxlength="48" value="${escapeText(team?.name??'')}"></label>
          <label>Description (optional)<input name="description" maxlength="120" value="${escapeText(team?.description??'')}"></label>
          <ol class="profile-edit-order"></ol>
          <div class="actions"><select name="character" aria-label="Team character"></select><button class="button" type="button" data-add>Add character</button></div>
          <div class="actions"><button class="button primary" type="submit">Save Featured Team</button><button type="button" class="button" data-remove-team>Remove Team</button></div>
          <p role="status"></p>
        </form>
      </section>
    </div>`;
  const dirty=new Set();
  const track=section=>value=>{
    if(value)dirty.add(section);
    else dirty.delete(section);
    setDirty(dirty.size>0);
  };
  connectUserEditor(root, profile, request, track('profile'));
  connectFeatured(root.querySelector('#featured-build-settings'), profile, request, track('builds'));
  connectFeaturedTeam(root.querySelector('#featured-team-form'), team, request, loadCharacters, track('team'));
}

export function settingsPage(root, key, profile, account, request, cardSettings, saveCardSettings, setDirty, {guest = false, signIn} = {}) {
  key = Object.hasOwn(categories, key) ? key : 'appearance';
  const identity = guest ? {} : account.identity();
  const content = {
    appearance: () => settingsForm(checkbox('headerName','Show my Leyra display name in the navigation',identity.headerName,guest),guest),
    linked: () => '<div id="account-management"></div>',
    privacy: () => settingsForm(`
      <fieldset${guest ? ' class="settings-locked" disabled' : ''}><legend>Profile visibility</legend>
      ${checkbox('public','Make my Leyra profile public',profile.public)}
      ${checkbox('showAccounts','Show verified Genshin accounts and profile links',profile.showAccounts)}
      ${checkbox('showFeatured','Show Featured Builds that visitors can access',profile.showFeatured)}</fieldset>
      <fieldset><legend>Build Card privacy</legend>
      ${checkbox('showName','Show player name on cards and PNG exports',cardSettings.showName)}
      ${checkbox('showUid','Show UID on cards and PNG exports',cardSettings.showUid)}</fieldset>`),
    account: () => guest
      ? '<div class="settings-discord settings-locked"><strong>No Discord account connected</strong></div><div id="account-management"></div>'
      : `<div class="settings-discord">${identity.avatar ? `<img class="avatar" src="${escapeText(identity.avatar)}" alt="" referrerpolicy="no-referrer">` : ''}
      <div><strong>${escapeText(identity.name)}</strong><p>Connected Discord account</p></div></div>
      <p>Joined ${profile.joinedAt ? new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(profile.joinedAt)) : '—'}</p>
      <div id="account-management"></div>`,
  };
  root.innerHTML = `<div class="page-heading"><h1>Settings</h1></div>
    <div class="settings-layout">
      <nav class="panel settings-sidebar" aria-label="Settings">${Object.entries(categories).map(([id,label]) =>
        `<a href="#settings/${id}"${id === key ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav>
      <section class="panel details settings-content" aria-labelledby="settings-heading">
        <h2 id="settings-heading">${categories[key]}</h2>
        ${guest ? `<div class="settings-guest-note">
          <p>Sign in to unlock account settings. Build Card privacy works without an account.</p>
          <div class="actions">
            <button type="button" class="button" data-guest-sign-in>Sign in with Discord</button>
            <a class="button" href="#support">Support</a>
          </div>
        </div>` : ''}
        ${content[key]()}
      </section>
    </div>`;
  if (guest) root.querySelector('[data-guest-sign-in]').addEventListener('click', () => void signIn?.());
  if (key === 'linked' || key === 'account') {
    const management = root.querySelector('#account-management');
    management.append(document.querySelector('#account-settings-panels').content.cloneNode(true));
    management.querySelector(`[data-account-panel="${key === 'linked' ? 'link' : 'account'}"]`).hidden = false;
    if (guest) {
      management.classList.add('settings-locked');
      management.inert = true;
      for (const control of management.querySelectorAll('button, input, select, textarea')) control.disabled = true;
      return;
    }
    const privacy = connectPrivacy(management, account);
    if (key === 'linked') void privacy.loadOwnership();
  } else {
    const form = root.querySelector('#settings-form');
    if (!guest || key === 'privacy') form.addEventListener('change', () => setDirty(true));
    form.onsubmit = async event => {
      event.preventDefault();
      if (guest) {
        if (key !== 'privacy') return;
        const stored = saveCardSettings({showName:form.elements.showName.checked,showUid:form.elements.showUid.checked});
        setDirty(false);
        form.querySelector('[role=status]').textContent = stored ? 'Saved in this browser.' : 'Applied for this visit. Browser storage is unavailable.';
        return;
      }
      const submit = event.submitter;
      submit.disabled = true;
      const status = form.querySelector('[role=status]');
      const checks = Object.fromEntries([...form.querySelectorAll('input')].map(input => [input.name,input.checked]));
      try {
        if (key === 'appearance') await account.update({ leyra_show_header_name: checks.headerName }, account.currentUser());
        else {
          const { showName,showUid,...privacy } = checks;
          await request('patch', { category: 'privacy', ...privacy });
          saveCardSettings({ showName,showUid });
        }
        if (form.isConnected) { setDirty(false); status.textContent = 'Settings saved.'; }
      } catch (error) {
        status.textContent = error.message;
      } finally { submit.disabled = false; }
    };
  }
}
