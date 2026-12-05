// Shared local section navigation; links retain native browser and keyboard behaviour.
export function sectionSwitch(label, tabs, active, detail = false, loading = false) {
  return `<nav class="calendar-switch section-switch ${label.toLowerCase()}-switch" aria-label="${label} sections"${loading ? ' inert aria-hidden="true"' : ''}>
    ${tabs.map(({key,title,to}) => `<a href="${to}"${key === active ? ` aria-current="${detail ? 'location' : 'page'}"` : ''}>${title}</a>`).join('')}
  </nav>`;
}
