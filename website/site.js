// Robo Violence 2 website: download button, download list, Discord link (ADR 0029), mobile menu, icons (ADR 0035), contact address.
// The exports are for tests/website/site.test.mjs; the DOM part runs only in a browser.

import { setMessage, setUpLanguage, translate } from './language.js';

const REPO = 'Hub-Tansky/RoboViolence2';
export const RELEASES_PAGE = `https://github.com/${REPO}/releases`;
const RELEASES_API = `https://api.github.com/repos/${REPO}/releases?per_page=10`;

// The Discord invite (never expires, no use limit). Empty: the menu entry says "soon".
export const DISCORD_INVITE = 'https://discord.gg/qdMpXmJHdh';

// The file behind each download button; release asset names come from build.yml (release job).
export const PLATFORMS = {
  windows: { label: 'Play now', suffix: '-setup.exe' },
  macos: { label: 'Play now', suffix: '.dmg', note: 'Apple Silicon (M1 or newer)' },
  deb: { label: 'Play now (.deb)', suffix: '-linux-x64.deb' },
  tarGz: { label: 'Play now (.tar.gz)', suffix: '-linux-x64.tar.gz' },
};

// The buttons each OS gets, in order. Browsers don't tell the Linux distribution, so Linux gets both packages.
export const BUTTONS = { windows: ['windows'], macos: ['macos'], linux: ['deb', 'tarGz'] };

// 'windows', 'macos', 'linux' or null (phones, Android tablets, unknown). iPadOS Safari reports a Mac and gets the .dmg.
export function detectOS(userAgent, platform = '') {
  const ua = `${userAgent} ${platform}`;
  if (/Android|iPhone|iPad|iPod|CrOS/i.test(ua)) return null;
  if (/Windows|Win64|Win32/i.test(ua)) return 'windows';
  if (/Mac/i.test(ua)) return 'macos';
  if (/Linux|X11/i.test(ua)) return 'linux';
  return null;
}

// The API lists releases newest first, pre-releases included.
export function newestRelease(releases) {
  return releases.find((r) => !r.draft) ?? null;
}

export function pickAsset(release, file) {
  const platform = PLATFORMS[file];
  if (!release || !platform) return null;
  return release.assets.find((a) => a.name.endsWith(platform.suffix)) ?? null;
}

function formatSize(bytes) {
  return `${(bytes / 1048576).toFixed(1)} MB`;
}

// The install guide's file list, where phones and unknown systems are sent.
export const DOWNLOADS = 'install.html#downloads';

// What one download button offers for a file of PLATFORMS: the file of the newest release, or the releases page.
// The note describes the release and the file offered for the platform.
export function downloadOffer(release, file) {
  const platform = PLATFORMS[file];
  const asset = pickAsset(release, file);
  if (!asset) return { label: platform.label, href: RELEASES_PAGE, note: 'Opens the GitHub releases page.' };
  const kind = release.prerelease ? 'alpha' : 'release';
  const note = [`${release.tag_name} ${kind}, ${asset.name}, ${formatSize(asset.size)}`, platform.note].filter(Boolean).join('. ');
  return { label: platform.label, href: asset.browser_download_url, note };
}

// The download buttons for this OS; phones and unknown systems get one button to the install guide's list.
export function downloadOffers(release, os) {
  const files = BUTTONS[os];
  if (!files) return [{ label: 'Play now', href: DOWNLOADS, note: 'Windows, macOS and Linux. Pick a file below.' }];
  return files.map((file) => downloadOffer(release, file));
}

// The page has one [data-download] link per possible button; links without an offer stay hidden.
function setUpDownload(links, release) {
  const offers = downloadOffers(release, detectOS(navigator.userAgent, navigator.userAgentData?.platform));
  links.forEach((button, i) => {
    const offer = offers[i];
    button.hidden = !offer;
    if (!offer) return;
    setMessage(button.querySelector('[data-label]'), offer.label);
    button.href = offer.href;
  });
}

function fillDownloadList(list, release) {
  if (!list || !release) return;
  list.replaceChildren(
    ...release.assets.map((a) => {
      const item = document.createElement('li');
      const link = document.createElement('a');
      link.href = a.browser_download_url;
      link.textContent = a.name;
      item.append(link, ` (${formatSize(a.size)})`);
      return item;
    }),
  );
  const tag = document.getElementById('release-tag');
  if (tag) {
    tag.textContent = `${release.tag_name}${release.prerelease ? ' (alpha)' : ''}`;
    tag.hidden = false;
  }
}

function setUpDiscord() {
  for (const link of document.querySelectorAll('[data-discord]')) {
    if (DISCORD_INVITE) {
      link.href = DISCORD_INVITE;
    } else {
      link.removeAttribute('href');
      link.title = translate('Coming soon');
      link.classList.add('soon');
    }
  }
}

// The menu button on phones opens and closes the menu; a chosen link or Escape closes it.
function setUpMenu() {
  const button = document.querySelector('[data-menu-button]');
  const menu = document.getElementById('menu');
  if (!button || !menu) return;
  const show = (open) => {
    menu.toggleAttribute('data-open', open);
    button.setAttribute('aria-expanded', String(open));
  };
  button.addEventListener('click', () => show(!menu.hasAttribute('data-open')));
  document.querySelector('.site-language')?.addEventListener('toggle', () => show(false));
  menu.addEventListener('click', (event) => event.target.closest('a') && show(false));
  document.addEventListener('keydown', (event) => event.key === 'Escape' && show(false));
}

// Keep the local screenshot until play. The public link also works without the embed.
function setUpGameplay() {
  const section = document.getElementById('gameplay');
  if (!section) return;
  const button = section.querySelector('button');
  const link = section.querySelector('a');
  button.hidden = false;
  button.addEventListener('click', () => {
    const player = document.createElement('iframe');
    player.className = 'gameplay-player';
    player.title = 'Robo Violence 2 – YouTube';
    player.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    player.allowFullscreen = true;
    player.referrerPolicy = 'strict-origin-when-cross-origin';
    const video = new URL(link.href).pathname.slice(1);
    player.src = `https://www.youtube-nocookie.com/embed/${video}?autoplay=1&playsinline=1`;
    section.querySelector('.gameplay-preview').replaceWith(player);
    section.querySelector('.arena-caption').replaceChildren(link);
    player.focus({ preventScroll: true });
  });
}

// Links to the old install section of the landing page (roboviolence.com/#install) go to the install guide.
export function movedSection(hash) {
  return hash === '#install' ? 'install.html' : null;
}

// A mail address assembled in the browser from data-user and data-domain: the page source never holds it, so
// address-harvesting bots that read HTML don't find it.
export function mailAddress(user, domain) {
  return user && domain ? `${user}@${domain}` : null;
}

function setUpMail() {
  for (const link of document.querySelectorAll('[data-mail]')) {
    const address = mailAddress(link.dataset.user, link.dataset.domain);
    if (!address) continue;
    link.href = `mailto:${address}`;
    link.textContent = address;
  }
}

async function main() {
  const moved = movedSection(location.hash);
  if (moved) {
    location.replace(moved);
    return;
  }
  setUpLanguage();
  globalThis.lucide?.createIcons();
  setUpMenu();
  setUpGameplay();
  setUpDiscord();
  setUpMail();
  const downloadLinks = document.querySelectorAll('[data-download]');
  const downloadList = document.getElementById('download-list');
  if (!downloadLinks.length && !downloadList) return;
  let release = null;
  try {
    const response = await fetch(RELEASES_API, { headers: { Accept: 'application/vnd.github+json' } });
    if (response.ok) release = newestRelease(await response.json());
  } catch {
    // Offline or rate-limited: the links keep pointing at the releases page.
  }
  if (downloadLinks.length) setUpDownload(downloadLinks, release);
  fillDownloadList(downloadList, release);
}

if (typeof document !== 'undefined') main();
