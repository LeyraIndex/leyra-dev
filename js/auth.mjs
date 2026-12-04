import { icon } from './icons.mjs';

export let accountSettings;
export async function accessToken() { return undefined; }
export function suggestedProfileAvatar() { return null; }
export async function connectAccount(mobile) {
  const button = document.querySelector('#discord-account');
  if (button) {
    button.querySelector('.account-art').innerHTML = icon('discord');
    button.disabled = false;
    button.title = 'Sign-in is available on live Leyra';
    button.addEventListener('click', () => {
      const status = document.querySelector('#auth-status');
      if (status) status.textContent = 'Sign in on live Leyra. This copy is for testing the layout.';
    });
  }
  accountSettings = {
    currentUser: () => null,
    identity: () => null,
    setHeaderName: () => {},
    reauthenticate: async () => { throw new Error('Sign-in is disabled in this preview.'); },
  };
}
