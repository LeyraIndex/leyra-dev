// Decorative calendar constellation; shared by the live header and its skeleton.
export const eventHeroArtwork = `<svg class="calendar-hero-art" width="510" height="215" viewBox="0 0 510 215" aria-hidden="true" focusable="false" fill="none">
  <defs>
    <radialGradient id="calendar-fate-halo"><stop stop-color="#b99efa" stop-opacity=".54"/><stop offset="1" stop-color="#8199ff" stop-opacity="0"/></radialGradient>
    <linearGradient id="calendar-fate-orbit" x1="52" y1="143" x2="463" y2="59" gradientUnits="userSpaceOnUse"><stop stop-color="#accfff" stop-opacity=".24"/><stop offset=".55" stop-color="#c5bafa" stop-opacity=".74"/><stop offset="1" stop-color="#e2bb91" stop-opacity=".38"/></linearGradient>
  </defs>
  <ellipse cx="261" cy="106" rx="136" ry="104" fill="url(#calendar-fate-halo)"/>
  <g stroke="url(#calendar-fate-orbit)">
    <ellipse cx="263" cy="111" rx="211" ry="63" transform="rotate(-12 263 111)"/>
    <ellipse cx="263" cy="111" rx="175" ry="71" transform="rotate(13 263 111)" opacity=".67" stroke-dasharray="2 7"/>
    <path d="M66 142 122 95l67 60 74-44 66-60 62 47 57-43" opacity=".52"/>
    <circle cx="263" cy="108" r="63" opacity=".53"/>
    <circle cx="263" cy="108" r="54" opacity=".49" fill="#252954"/>
    <circle cx="263" cy="108" r="47" opacity=".47" stroke-dasharray="1 5"/>
    <circle class="calendar-hero-satellite" cx="122" cy="95" r="32" fill="#213259"/>
    <circle class="calendar-hero-satellite" cx="391" cy="98" r="34" fill="#303351"/>
  </g>
  <image class="calendar-hero-collectible calendar-hero-satellite" x="96" y="69" width="52" height="52" href="assets/event-art/hero-primogem.webp"/>
  <image class="calendar-hero-collectible calendar-hero-fate" x="219" y="64" width="88" height="88" href="assets/event-art/hero-fate.webp"/>
  <image class="calendar-hero-collectible calendar-hero-satellite" x="361" y="68" width="60" height="60" href="assets/event-art/hero-crown.webp"/>
  <g fill="currentColor">
    <circle cx="66" cy="142" r="2"/><circle cx="189" cy="155" r="3"/><circle cx="448" cy="55" r="2"/>
    <circle cx="154" cy="59" r="1.6"/><circle cx="344" cy="165" r="1.8"/><circle cx="440" cy="137" r="1.5"/>
    <path d="m329 40 3 8 8 3-8 3-3 8-3-8-8-3 8-3Zm-221 114 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z"/>
    <path d="m216 43 2 6 6 2-6 2-2 6-2-6-6-2 6-2Zm87 117 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" opacity=".72"/>
  </g>
</svg>`;
