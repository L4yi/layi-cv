const fs = require('fs');
const path = require('path');
const ts = require('typescript');

const SITE_URL = 'https://layiwola.cv';
const SITE_NAME = 'Layi — layiwola.cv';
const AUTHOR_NAME = 'Oladejo Muhaz Olayiwola (Layi)';

function loadProjectsFromPortfolioData() {
  const filePath = path.resolve('src', 'data', 'portfolioData.ts');
  const source = fs.readFileSync(filePath, 'utf8');

  // Transpile TypeScript to CommonJS in memory so projectsData is the single source of truth
  const transpiled = ts.transpileModule(source, {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2020
    }
  });

  const mod = { exports: {} };
  const fn = new Function('exports', 'require', 'module', transpiled.outputText);
  fn(mod.exports, require, mod);
  return mod.exports.projectsData || [];
}

function escapeXml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function escapeHtmlAttr(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function resolveAbsoluteImage(imagePath) {
  if (!imagePath) return `${SITE_URL}/og-image.png`;
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  return `${SITE_URL}${imagePath.startsWith('/') ? '' : '/'}${imagePath}`;
}

function generateRobotsTxt() {
  const robots = [
    '# robots.txt for https://layiwola.cv',
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${SITE_URL}/sitemap.xml`,
    `Host: ${SITE_URL}`
  ].join('\n') + '\n';

  fs.writeFileSync(path.resolve('public', 'robots.txt'), robots, 'utf8');
  console.log('Generated public/robots.txt');
}

function generateManifest() {
  const manifest = {
    name: 'Layi (Oladejo Muhaz Olayiwola) — Frontend Engineer & Product Designer',
    short_name: 'Layi · CV',
    description:
      'Portfolio of Oladejo Muhaz Olayiwola (Layi) — Frontend Engineer, Full-Stack Builder, and Product Designer.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    background_color: '#fafafa',
    theme_color: '#0c0c0e',
    icons: [
      {
        src: '/icon-192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any maskable'
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any maskable'
      },
      {
        src: '/favicon.svg',
        sizes: 'any',
        type: 'image/svg+xml'
      }
    ]
  };

  fs.writeFileSync(
    path.resolve('public', 'manifest.webmanifest'),
    JSON.stringify(manifest, null, 2) + '\n',
    'utf8'
  );
  console.log('Generated public/manifest.webmanifest');
}

function generateSitemap(projects) {
  const today = new Date().toISOString().split('T')[0];

  const homeEntry = `  <url>
    <loc>${SITE_URL}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
    <image:image>
      <image:loc>${SITE_URL}/og-image.png</image:loc>
      <image:title>${escapeXml('Layi (Oladejo Muhaz Olayiwola) — Frontend Engineer & Product Designer')}</image:title>
    </image:image>
  </url>`;

  const projectEntries = projects
    .map((p) => {
      const imgUrl = resolveAbsoluteImage(p.image);
      return `  <url>
    <loc>${SITE_URL}/projects/${escapeXml(p.id)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>${p.featured ? '0.9' : '0.8'}</priority>
    <image:image>
      <image:loc>${escapeXml(imgUrl)}</image:loc>
      <image:title>${escapeXml(p.title)}</image:title>
    </image:image>
  </url>`;
    })
    .join('\n');

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${homeEntry}
${projectEntries}
</urlset>
`;

  fs.writeFileSync(path.resolve('public', 'sitemap.xml'), xml, 'utf8');
  console.log(`Generated public/sitemap.xml (${1 + projects.length} URLs)`);
}

function replaceOrInsertTag(html, regex, replacement) {
  if (regex.test(html)) {
    return html.replace(regex, replacement);
  }
  return html.replace('</head>', `  ${replacement}\n  </head>`);
}

function generatePrerenderedProjectHtml(projects) {
  const distIndexPath = path.resolve('dist', 'index.html');
  if (!fs.existsSync(distIndexPath)) {
    throw new Error('dist/index.html not found. Run postbuild after vite build.');
  }

  const baseHtml = fs.readFileSync(distIndexPath, 'utf8');

  for (const project of projects) {
    const routeUrl = `${SITE_URL}/projects/${project.id}`;
    const pageTitle = `${project.title} — Layi (Oladejo Muhaz Olayiwola)`;
    const description = (project.tagline || project.description || '').slice(0, 160);
    const ogImage = resolveAbsoluteImage(project.image);
    const keywords = [project.title, ...(project.tags || []), 'Layi', 'Oladejo Muhaz Olayiwola', 'layiwola.cv'].join(', ');

    const routeJsonLd = {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'SoftwareApplication',
          '@id': `${routeUrl}#project`,
          name: project.title,
          description: project.longDescription || project.description,
          applicationCategory: project.category === 'mobile' ? 'MobileApplication' : 'WebApplication',
          operatingSystem: project.category === 'mobile' ? 'Android' : 'Web Browser',
          url: project.liveUrl || routeUrl,
          sameAs: [project.liveUrl, project.githubUrl].filter(Boolean),
          image: ogImage,
          keywords: (project.tags || []).join(', '),
          author: {
            '@type': 'Person',
            '@id': `${SITE_URL}/#person`,
            name: 'Oladejo Muhaz Olayiwola',
            alternateName: ['Layi', 'L4yi'],
            url: SITE_URL
          }
        },
        {
          '@type': 'BreadcrumbList',
          itemListElement: [
            {
              '@type': 'ListItem',
              position: 1,
              name: 'Home',
              item: `${SITE_URL}/`
            },
            {
              '@type': 'ListItem',
              position: 2,
              name: project.title,
              item: routeUrl
            }
          ]
        }
      ]
    };

    let html = baseHtml;
    html = replaceOrInsertTag(html, /<title>[\s\S]*?<\/title>/i, `<title>${escapeXml(pageTitle)}</title>`);
    html = replaceOrInsertTag(
      html,
      /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="description" content="${escapeHtmlAttr(description)}" />`
    );
    html = replaceOrInsertTag(
      html,
      /<meta\s+name="keywords"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="keywords" content="${escapeHtmlAttr(keywords)}" />`
    );
    html = replaceOrInsertTag(
      html,
      /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
      `<link rel="canonical" href="${escapeHtmlAttr(routeUrl)}" />`
    );
    html = replaceOrInsertTag(
      html,
      /<meta\s+property="og:type"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:type" content="article" />`
    );
    html = replaceOrInsertTag(
      html,
      /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:url" content="${escapeHtmlAttr(routeUrl)}" />`
    );
    html = replaceOrInsertTag(
      html,
      /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:title" content="${escapeHtmlAttr(pageTitle)}" />`
    );
    html = replaceOrInsertTag(
      html,
      /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:description" content="${escapeHtmlAttr(description)}" />`
    );
    html = replaceOrInsertTag(
      html,
      /<meta\s+property="og:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:image" content="${escapeHtmlAttr(ogImage)}" />`
    );
    html = replaceOrInsertTag(
      html,
      /<meta\s+property="og:image:secure_url"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:image:secure_url" content="${escapeHtmlAttr(ogImage)}" />`
    );
    html = html
      .replace(/\s*<meta\s+property="og:image:(type|width|height)"\s+content="[^"]*"\s*\/?>/gi, '');
    html = replaceOrInsertTag(
      html,
      /<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/?>/i,
      `<meta property="og:image:alt" content="${escapeHtmlAttr(project.title)}" />`
    );
    html = replaceOrInsertTag(
      html,
      /<meta\s+name="twitter:url"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:url" content="${escapeHtmlAttr(routeUrl)}" />`
    );
    html = replaceOrInsertTag(
      html,
      /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:title" content="${escapeHtmlAttr(pageTitle)}" />`
    );
    html = replaceOrInsertTag(
      html,
      /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:description" content="${escapeHtmlAttr(description)}" />`
    );
    html = replaceOrInsertTag(
      html,
      /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:image" content="${escapeHtmlAttr(ogImage)}" />`
    );
    html = replaceOrInsertTag(
      html,
      /<meta\s+name="twitter:image:alt"\s+content="[^"]*"\s*\/?>/i,
      `<meta name="twitter:image:alt" content="${escapeHtmlAttr(project.title)}" />`
    );
    html = replaceOrInsertTag(
      html,
      /<script\s+id="route-jsonld"\s+type="application\/ld\+json">[\s\S]*?<\/script>/i,
      `<script id="route-jsonld" type="application/ld+json">${JSON.stringify(routeJsonLd)}</script>`
    );

    const outDir = path.resolve('dist', 'projects', project.id);
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'index.html'), html, 'utf8');
  }

  console.log(`Pre-rendered ${projects.length} project SEO HTML routes in dist/projects/*/index.html`);
}

const mode = process.argv.includes('--postbuild') ? 'postbuild' : 'prebuild';
const projects = loadProjectsFromPortfolioData();

if (mode === 'prebuild') {
  generateRobotsTxt();
  generateManifest();
  generateSitemap(projects);
} else {
  generatePrerenderedProjectHtml(projects);
}
