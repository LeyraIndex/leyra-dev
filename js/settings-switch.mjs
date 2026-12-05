import { sectionSwitch } from './section-switch.mjs?v=20261205.settings-switch';

export const settingsCategories = Object.freeze({
  appearance: { label:'Appearance', glyph:'spark', description:'Control animations and how your name appears in the navigation.' },
  linked: { label:'Linked Accounts', glyph:'users', description:'Manage the Genshin UIDs linked to your Leyra account.' },
  privacy: { label:'Privacy', glyph:'shield', description:'Choose what other players can see and what appears on your Build Cards.' },
  account: { label:'Account', glyph:'nav-portrait', description:'View your Discord connection and manage your Leyra account.' },
});

const tabs = Object.entries(settingsCategories).map(([key,{label:title}]) => ({key,title,to:'#settings/'+key}));
export function settingsSwitch(active = 'appearance', loading = false) {
  return sectionSwitch('Settings',tabs,active,false,loading,'settings-tabs');
}
