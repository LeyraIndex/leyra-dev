import { escapeText } from './views.mjs?v=20261202.209';
import { connectPrivacy } from './account-privacy.mjs?v=20261204.leyra-dev-discord1';
import { userEditor, connectUserEditor, connectFeatured, connectFeaturedTeam } from './user-profile.mjs?v=20261204.upgrade-calculator';

const categories = { appearance: 'Appearance', linked: 'Linked Accounts', privacy: 'Privacy', account: 'Account' };
const checkbox = (field, label, active) => `<label class="account-checkbox"><input type="checkbox" name="${field}"${active ? ' checked' : ''}>${label}</label>`;
const settingsForm = controls => `<form class="account-form" id="settings-form">${controls}
  <button class="button primary" type="submit">Save Changes</button><p role="status"></p></form>`;

export function guestSettingsPage(root, cardSettings, saveCardSettings, signIn, setDirty) {
  root.innerHTML = `<div class="page-heading"><h1>Settings</h1><p>Preferences saved in this browser.</p></div>
    <div class="guest-settings-layout">
      <section class="panel details settings-content">
        <h2>Build Card privacy</h2>
        <p>Set the defaults for your Build Cards and PNG exports. Per-build edits still take priority.</p>
        ${settingsForm(`
          ${checkbox('showName','Show player name',cardSettings.showName)}
          ${checkbox('showUid','Show UID',cardSettings.showUid)}`)}
      </section>
      <section class="panel details settings-content">
        <h2>Leyra account</h2><p>Sign in to manage your profile, linked UIDs, or account privacy.</p>
        <div class="actions">
          <button class="button" type="button" data-guest-sign-in>Sign in with Discord</button>
          <a class="button" href="#support">Support</a>
        </div>
      </section>
    </div>`;
  const form = root.querySelector('#settings-form');
  form.addEventListener('change', () => setDirty(true));
  form.onsubmit = event => {
    event.preventDefault();
    const settings = {showName:form.elements.showName.checked,showUid:form.elements.showUid.checked};
    const stored = saveCardSettings(settings);
    setDirty(false);
    form.querySelector('[role=status]').textContent = stored ? 'Saved in this browser.' : 'Applied for this visit. Browser storage is unavailable.';
  };
  root.querySelector('[data-guest-sign-in]').addEventListener('click', () => void signIn());
}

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

export function settingsPage(root, key, profile, account, request, cardSettings, saveCardSettings, setDirty) {
  key = Object.hasOwn(categories, key) ? key : 'appearance';
  const identity = account.identity();
  const content = {
    appearance: () => settingsForm(checkbox('headerName','Show my Leyra display name in the navigation',identity.headerName)),
    linked: () => '<div id="account-management"></div>',
    privacy: () => settingsForm(`
      <fieldset><legend>Profile visibility</legend>
      ${checkbox('public','Make my Leyra profile public',profile.public)}
      ${checkbox('showAccounts','Show verified Genshin accounts and profile links',profile.showAccounts)}
      ${checkbox('showFeatured','Show Featured Builds that visitors can access',profile.showFeatured)}</fieldset>
      <fieldset><legend>Build Card privacy</legend>
      ${checkbox('showName','Show player name on cards and PNG exports',cardSettings.showName)}
      ${checkbox('showUid','Show UID on cards and PNG exports',cardSettings.showUid)}</fieldset>`),
    account: () => `<div class="settings-discord">${identity.avatar ? `<img class="avatar" src="${escapeText(identity.avatar)}" alt="" referrerpolicy="no-referrer">` : ''}
      <div><strong>${escapeText(identity.name)}</strong><p>Connected Discord account</p></div></div>
      <p>Joined ${profile.joinedAt ? new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(profile.joinedAt)) : '—'}</p>
      <div id="account-management"></div>`,
  };
  root.innerHTML = `<div class="page-heading"><h1>Settings</h1></div>
    <div class="settings-layout">
      <nav class="panel settings-sidebar" aria-label="Settings">${Object.entries(categories).map(([id,label]) =>
        `<a href="#settings/${id}"${id === key ? ' aria-current="page"' : ''}>${label}</a>`).join('')}</nav>
      <section class="panel details settings-content" aria-labelledby="settings-heading">
        <h2 id="settings-heading">${categories[key]}</h2>${content[key]()}
      </section>
    </div>`;
  if (key === 'linked' || key === 'account') {
    const management = root.querySelector('#account-management');
    management.append(document.querySelector('#account-settings-panels').content.cloneNode(true));
    management.querySelector(`[data-account-panel="${key === 'linked' ? 'link' : 'account'}"]`).hidden = false;
    const privacy = connectPrivacy(management, account);
    if (key === 'linked') void privacy.loadOwnership();
  } else {
    const form = root.querySelector('#settings-form');
    form.addEventListener('change', () => setDirty(true));
    form.onsubmit = async event => {
      event.preventDefault();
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
