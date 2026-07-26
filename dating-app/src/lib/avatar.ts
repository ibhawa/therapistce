// Self-contained SVG "photo" placeholder (data URI) so the demo works
// with zero network dependencies. Real deployments replace these with
// Supabase Storage URLs uploaded during onboarding.
const GRADIENTS: [string, string][] = [
  ['#fc4a36', '#ff9a8b'],
  ['#8148ff', '#c9b6ff'],
  ['#ff7160', '#8148ff'],
  ['#7027fa', '#fc4a36'],
  ['#ea2f1c', '#f4a261'],
  ['#4f19b3', '#9c78ff'],
];

export function initials(name: string): string {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

export function generateAvatar(seed: string, name: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  const [c1, c2] = GRADIENTS[hash % GRADIENTS.length];
  const label = initials(name) || '?';

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="500" viewBox="0 0 400 500">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c1}" />
        <stop offset="100%" stop-color="${c2}" />
      </linearGradient>
    </defs>
    <rect width="400" height="500" fill="url(#g)" />
    <text x="200" y="270" font-family="Inter, sans-serif" font-size="140" font-weight="700"
      fill="rgba(255,255,255,0.92)" text-anchor="middle" dominant-baseline="middle">${label}</text>
  </svg>`;

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}
