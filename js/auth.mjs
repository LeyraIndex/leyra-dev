export let accountSettings;
export async function accessToken() { return undefined; }
export function suggestedProfileAvatar() { return null; }
export async function connectAccount() {
  accountSettings = {
    currentUser: () => null,
    identity: () => null,
    setHeaderName: () => {},
    reauthenticate: async () => { throw new Error('Sign-in is disabled in this preview.'); },
  };
}
