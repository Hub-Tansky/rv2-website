// Tailwind Play CDN theme shared by every page (ADR 0035). Loaded right after the CDN script, before the page renders.
// Colours and type follow the game's style guide (ADR 0005): amber acts, red and blue are kept for team things.
// Colours are the site's palette; layout steps target 360 px phones, 768 px tablets and 1366-1920 px desktops,
// with content kept in a 1200 px container. The component classes hold the shared page chrome (menu, footer, page
// frame) and `.prose-rv` styles the plain HTML of the text pages.
// A block, so the palette constants stay out of the global scope the pages share.
{
  // Each page's inline <style> repeats ink and fg for the first paint (no white flash): change them there too.
  const c = {
    ink: '#15191b',
    panel: '#1e2425',
    line: '#5a574e',
    fg: '#e1e1e1',
    muted: '#a3a3a3',
    oil: '#0b0b0c',
    amber: '#ffa637',
    amberHover: '#ffbd69',
  };
  // Resolved against this script, so the pages in docs/ find the files too.
  const base = document.currentScript.src;
  const asset = (path) => `url("${new URL(path, base)}")`;
  const teko = (weight, file) => ({ fontFamily: 'Teko', fontWeight: weight, fontDisplay: 'swap', src: `${asset(`fonts/${file}`)} format("truetype")` });
  const barlow = (weight, file) => ({ fontFamily: 'Barlow Semi Condensed', fontWeight: weight, fontDisplay: 'swap', src: `${asset(`fonts/${file}`)} format("truetype")` });
  const display = { fontFamily: 'Teko, "Barlow Semi Condensed", system-ui, sans-serif', textTransform: 'uppercase', textWrap: 'balance' };
  // The game's menu plate: bevelled steel with a rivet in each corner. Browsers without corner-shape round the corners.
  const bevel = { borderRadius: '10px', cornerShape: 'bevel' };
  const rivet = (x, y) => `radial-gradient(circle at ${x} ${y}, #797672 0 1px, ${c.oil} 1.5px 2.5px, transparent 3px)`;
  const rivets = [rivet('12px', '12px'), rivet('calc(100% - 12px)', '12px'), rivet('12px', 'calc(100% - 12px)'), rivet('calc(100% - 12px)', 'calc(100% - 12px)')].join(', ');
  const plate = { ...bevel, background: `${rivets}, ${c.panel}`, border: `1px solid ${c.line}`, boxShadow: `0 10px 24px -8px ${c.oil}` };

  const button = {
    ...display,
    ...bevel,
    maxWidth: '100%',
    textAlign: 'center',
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.6rem',
    fontWeight: '600',
    fontSize: '1.6rem',
    lineHeight: '1',
    padding: '0.85rem 1.6rem 0.75rem',
    transition: 'background-color 150ms, border-color 150ms, transform 150ms',
    '&:active': { transform: 'translateY(1px)' },
  };
  const link = { color: c.fg, textDecoration: 'underline', textDecorationColor: c.amber, textDecorationThickness: '2px', textUnderlineOffset: '3px', '&:hover': { color: c.amber } };

  tailwind.config = {
    theme: {
      screens: { sm: '480px', md: '768px', lg: '1024px', xl: '1366px' },
      extend: {
        colors: {
          ink: c.ink,
          panel: c.panel,
          line: c.line,
          fg: c.fg,
          muted: c.muted,
          oil: c.oil,
          amber: c.amber,
          link: c.amber,
        },
        fontFamily: { display: ['Teko', '"Barlow Semi Condensed"', 'system-ui', 'sans-serif'], sans: ['Barlow Semi Condensed', 'system-ui', '-apple-system', '"Segoe UI"', 'sans-serif'] },
      },
    },
    plugins: [
      ({ addBase, addComponents, theme }) => {
        const md = `@media (min-width: ${theme('screens.md')})`;
        // The menu folds into the toggled panel below 1024 px: tablets get the panel too.
        const lg = `@media (min-width: ${theme('screens.lg')})`;

        addBase({ '@font-face': [
          teko(600, 'Teko-SemiBold.ttf'),
          teko(700, 'Teko-Bold.ttf'),
          barlow(500, 'BarlowSemiCondensed-Medium.ttf'),
          barlow(600, 'BarlowSemiCondensed-SemiBold.ttf'),
        ] });
        addBase({
          '::selection': { background: c.amber, color: c.oil },
          html: { scrollBehavior: 'smooth', colorScheme: 'dark', scrollbarColor: `${c.line} ${c.ink}`, accentColor: c.amber, '@media (prefers-reduced-motion: reduce)': { scrollBehavior: 'auto' } },
          // The component classes set display, which would otherwise show a hidden button
          '[hidden]': { display: 'none !important' },
          body: { overflowWrap: 'anywhere', minHeight: '100vh', background: c.ink, color: c.fg, fontFamily: 'Barlow Semi Condensed, system-ui, -apple-system, "Segoe UI", sans-serif', fontSize: '17px', lineHeight: '1.625', WebkitFontSmoothing: 'antialiased', MozOsxFontSmoothing: 'grayscale' },
          '[id]': { scrollMarginTop: '5rem' },
          code: { overflowWrap: 'anywhere', background: c.panel, border: `1px solid ${c.line}`, borderRadius: '4px', padding: '0 4px', fontSize: '0.9em' },
          pre: { background: c.panel, border: `1px solid ${c.line}`, borderRadius: '10px', padding: '14px 18px', overflowX: 'auto', fontSize: '0.95rem' },
          'pre code': { overflowWrap: 'normal', background: 'none', border: '0', padding: '0' },
          'a:focus-visible, button:focus-visible, summary:focus-visible': { outline: `2px solid ${c.amber}`, outlineOffset: '3px' },
        });
        addComponents({
          // The 1200 px content column with its side gutter, for the chrome and every page section
          '.site-container': {
            maxWidth: '1200px',
            marginLeft: 'auto',
            marginRight: 'auto',
            paddingLeft: '1rem',
            paddingRight: '1rem',
            [md]: { paddingLeft: '1.5rem', paddingRight: '1.5rem' },
          },
          // Page chrome: the sticky menu bar (a toggled panel below 1024 px) and the footer
          '.site-header': { position: 'sticky', top: '0', zIndex: '20', borderBottom: `1px solid ${c.line}`, background: c.ink },
          '.site-nav': { position: 'relative', display: 'flex', alignItems: 'center', gap: '0.75rem', paddingTop: '0.75rem', paddingBottom: '0.75rem', [lg]: { gap: '2rem' } },
          '.site-brand': { marginRight: 'auto', display: 'flex', alignItems: 'center', gap: '0.75rem', ...display, fontSize: '1.6rem', lineHeight: '1', fontWeight: '700', color: c.fg },
          '.site-brand img': { width: '2rem', height: '2rem', borderRadius: '0.5rem' },
          '.menu-button': {
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '2.75rem',
            height: '2.75rem',
            borderRadius: '0.5rem',
            border: `1px solid ${c.line}`,
            color: c.fg,
            '&:hover': { borderColor: c.amber },
            [lg]: { display: 'none' },
          },
          '.menu': {
            position: 'absolute',
            left: '0',
            right: '0',
            top: '100%',
            display: 'none',
            flexDirection: 'column',
            borderBottom: `1px solid ${c.line}`,
            background: c.ink,
            padding: '0 1rem 0.75rem',
            '&[data-open]': { display: 'flex' },
            [md]: { paddingLeft: '1.5rem', paddingRight: '1.5rem' },
            [lg]: { position: 'static', display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '2rem', border: '0', background: 'transparent', padding: '0' },
          },
          '.nav-link': {
            color: c.muted,
            ...display,
            fontSize: '1.35rem',
            lineHeight: '1',
            fontWeight: '600',
            padding: '0.75rem 0',
            transition: 'color 150ms',
            '&:hover, &[aria-current]': { color: c.fg, textDecoration: 'underline', textDecorationColor: c.amber, textDecorationThickness: '2px', textUnderlineOffset: '0.4rem' },
            [lg]: { padding: '0' },
          },
          '.site-language': {
            position: 'relative',
            flexShrink: '0',
            color: c.fg,
            '& summary': {
              cursor: 'pointer',
              border: `1px solid ${c.line}`,
              borderRadius: '0.5rem',
              padding: '0.5rem 0.7rem',
              fontSize: '0.95rem',
              fontWeight: '600',
            },
            '& summary:hover, &[open] summary': { borderColor: c.amber },
          },
          '.site-language-option': {
            position: 'absolute',
            insetInlineEnd: '0',
            top: 'calc(100% + 0.5rem)',
            background: c.panel,
            border: `1px solid ${c.line}`,
            padding: '0.25rem',
            borderRadius: '0.5rem',
            minWidth: '10rem',
            maxWidth: 'calc(100vw - 2rem)',
            maxHeight: '65vh',
            overflowY: 'auto',
            '& button': { display: 'block', width: '100%', textAlign: 'start', padding: '0.5rem 0.875rem', minHeight: '44px' },
            '& button:hover': { background: c.ink },
            '& button[aria-pressed="true"]': { color: c.amber, fontWeight: '600' },
          },
          // The Download entry is a plain link on the landing page (its hero has the big button) and a button on every
          // other page, so the call to action stays visible wherever a visitor lands.
          'body:has(main.page) .nav-cta': {
            ...bevel,
            alignSelf: 'flex-start',
            marginTop: '0.5rem',
            background: c.amber,
            color: c.oil,
            padding: '0.45rem 1rem 0.35rem',
            '&:hover, &[aria-current]': { background: c.amberHover, color: c.oil },
            [lg]: { marginTop: '0', marginBlock: '-0.375rem', padding: '0.45rem 0.9rem 0.35rem' },
          },
          '.site-footer': { borderTop: `1px solid ${c.line}` },
          '.site-footer-inner': {
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
            paddingTop: '2.5rem',
            paddingBottom: '2.5rem',
            fontSize: '0.875rem',
            color: c.muted,
            [md]: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
          },
          '.footer-link': { color: c.muted, '&:hover': { color: c.fg } },
          // Text pages: the content container
          '.page': { position: 'relative' },
          '.page-body': { position: 'relative', paddingTop: '3rem', paddingBottom: '3rem', [md]: { paddingTop: '5rem', paddingBottom: '5rem' } },
          '.link': link,
          '.btn-primary': { ...button, background: c.amber, color: c.oil, '&:hover': { background: c.amberHover } },
          '.btn-secondary': { ...button, border: `1px solid ${c.line}`, background: c.ink, color: c.fg, '&:hover': { borderColor: c.amber } },
          '.plate': plate,
          '.card': { ...plate, padding: '1.75rem' },
          '.notice': { ...plate, padding: '1.1rem 1.75rem' },
          // Landing page: a real gameplay strip follows the compact game title and download offer.
          '.title': { ...display, fontSize: 'clamp(2.75rem, 11vw, 4.25rem)', fontWeight: '700', lineHeight: '0.86', color: c.fg },
          '.heading': { ...display, fontWeight: '700', fontSize: 'clamp(2.5rem, 5vw, 3.75rem)', lineHeight: '0.95' },
          '.subheading': { ...display, fontWeight: '600', fontSize: '1.9rem', lineHeight: '1' },
          '.gameplay-preview': { position: 'relative', display: 'grid', placeItems: 'center' },
          '.gameplay-play': {
            ...bevel,
            position: 'absolute',
            display: 'grid',
            placeItems: 'center',
            width: 'clamp(4rem, 8vw, 5rem)',
            aspectRatio: '1.4',
            background: c.oil,
            color: c.amber,
            border: `2px solid ${c.amber}`,
            boxShadow: `0 3px 12px ${c.oil}`,
            '&::before': { content: '""', marginLeft: '0.2rem', borderBlock: '0.7rem solid transparent', borderLeft: '1.15rem solid currentColor' },
            '&:hover, &:focus-visible': { background: c.amber, color: c.oil },
          },
          '.gameplay-player': { width: '100%', aspectRatio: '16 / 9', minHeight: '200px', background: c.oil },
          '.arena-caption span:nth-child(2)': { order: '1', width: '100%', [md]: { order: '0', width: 'auto' } },
          '.arena-caption': { display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: '0.25rem 1rem', borderTop: `1px solid ${c.line}`, background: c.oil, padding: '0.5rem 0.75rem', color: c.fg, fontSize: '0.875rem', lineHeight: '1.25' },
          // Forms (submit-map.html): labelled fields, hints and the error line under a field
          '.field': { display: 'block', margin: '0 0 1.25rem' },
          '.field-label': { display: 'block', fontWeight: '600', marginBottom: '0.35rem' },
          '.field-hint': { display: 'block', color: c.muted, fontSize: '0.9rem', marginTop: '0.3rem' },
          '.field-error': { display: 'block', color: c.amber, fontSize: '0.9rem', marginTop: '0.3rem' },
          '.input': {
            width: '100%',
            background: c.panel,
            color: c.fg,
            border: `1px solid ${c.line}`,
            borderRadius: '10px',
            padding: '0.6rem 0.8rem',
            '&:focus': { outline: `2px solid ${c.amber}`, outlineOffset: '1px' },
            '&[readonly]': { color: c.muted },
            '&[aria-invalid="true"]': { borderColor: c.amber, borderWidth: '2px' },
          },
          '.choice': { display: 'flex', alignItems: 'flex-start', gap: '0.6rem', margin: '0 0 0.5rem' },
          '.choice input': { marginTop: '0.4rem', accentColor: c.amber },
          '.agreement-text': { marginBottom: '1rem', whiteSpace: 'pre-wrap', maxHeight: '24rem', overflowY: 'auto', background: c.panel, border: `1px solid ${c.line}`, borderRadius: '10px', padding: '14px 18px', fontSize: '0.95rem' },
          '.btn-primary:disabled, .btn-secondary:disabled': { opacity: '0.5', cursor: 'not-allowed', transform: 'none' },
          '.prose-rv': { lineHeight: '1.7' },
          '.prose-rv h1': { ...display, fontSize: 'clamp(2.75rem, 6vw, 4rem)', lineHeight: '0.95', fontWeight: '700', margin: '0 0 1.25rem' },
          '.prose-rv h2': { ...display, fontSize: '2.2rem', lineHeight: '1', fontWeight: '600', margin: '2.75rem 0 0.75rem' },
          '.prose-rv h3': { ...display, fontSize: '1.6rem', lineHeight: '1.1', fontWeight: '600', margin: '1.75rem 0 0.5rem' },
          '.prose-rv > p, .prose-rv > ul, .prose-rv > ol': { maxWidth: '72ch' },
          '.prose-rv.prose-wide > p, .prose-rv.prose-wide > ul, .prose-rv.prose-wide > ol': { maxWidth: 'none' },
          '.macos-open-anyway': { height: 'auto', border: `1px solid ${c.line}`, borderRadius: '4px' },
          '.prose-rv p, .prose-rv ul, .prose-rv ol, .prose-rv pre': { margin: '0 0 1rem' },
          '.prose-rv ul': { listStyle: 'disc', paddingLeft: '1.4rem' },
          '.prose-rv ol': { listStyle: 'decimal', paddingLeft: '1.4rem' },
          '.prose-rv li': { margin: '0.3rem 0' },
          '.prose-rv a': link,
          '.prose-rv strong': { color: c.fg },
          '.prose-rv table': { width: '100%', borderCollapse: 'collapse', margin: '0 0 1.5rem', fontSize: '0.975rem' },
          '.prose-rv th': { textAlign: 'left', fontWeight: '600', color: c.muted, borderBottom: `1px solid ${c.line}`, padding: '0.5rem 0.75rem 0.5rem 0' },
          '.prose-rv td': { borderBottom: `1px solid ${c.line}`, padding: '0.6rem 0.75rem 0.6rem 0', verticalAlign: 'top' },
        });
      },
    ],
  };
}
