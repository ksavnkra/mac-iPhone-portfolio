import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { SITE } from './src/content.js';

// What search engines and link previews read. Anything in content.js still in [square brackets] is left out.
// The address is also in public/robots.txt and public/sitemap.xml. It must be the one that n4kr4.in redirects to.
const url = 'https://www.n4kr4.in/';
const filled = (text) => text && !text.startsWith('[') ? text : undefined;
const name = SITE.fullName;
const who = [name, filled(SITE.role), filled(SITE.city)].filter(Boolean).join(', ');
const description = `${who}. A portfolio that works like a real Mac, or an iPhone on your phone: open the apps to see projects, resume, skills and contact details.`;
const links = [SITE.contact.github, SITE.contact.linkedin].filter(Boolean);
const person = {
  '@type': 'Person', name, givenName: SITE.name, alternateName: 'n4kr4', url,
  jobTitle: filled(SITE.role), homeLocation: filled(SITE.city), description: filled(SITE.about[0]), sameAs: links.length ? links : undefined,
};
const meta = (attrs) => ({ tag: 'meta', attrs });
const seo = {
  name: 'seo',
  transformIndexHtml: (html) => ({
    html: html.replace('<noscript></noscript>', `<noscript><h1>${name}</h1><p>${description}</p><p>This portfolio needs JavaScript.</p></noscript>`),
    tags: [
      meta({ name: 'description', content: description }),
      { tag: 'link', attrs: { rel: 'canonical', href: url } },
      ...Object.entries({ type: 'profile', site_name: name, title: `${name} | ${SITE.name}’s Mac`, description, url, image: `${url}assets/share.jpg`, 'image:width': '1200', 'image:height': '630' })
        .map(([key, content]) => meta({ property: `og:${key}`, content })),
      meta({ name: 'twitter:card', content: 'summary_large_image' }),
      { tag: 'script', attrs: { type: 'application/ld+json' }, children: JSON.stringify({ '@context': 'https://schema.org', '@graph': [
        { '@type': 'WebSite', name, alternateName: ['n4kr4', 'n4kr4.in'], url }, { '@type': 'ProfilePage', url, mainEntity: person }] }) },
    ].map((tag) => ({ ...tag, injectTo: 'head' })), // after the charset, which has to come first
  }),
};

// base './' lets the built site run from any address, including a sub-folder.
export default defineConfig({ base: './', plugins: [react(), seo] });
