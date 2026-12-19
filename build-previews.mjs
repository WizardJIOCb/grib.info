import { mkdir, readFile, writeFile } from 'node:fs/promises';

const source = (await readFile(new URL('./public/designs/classic.html', import.meta.url), 'utf8')).replaceAll('\r\n', '\n');
const catalog = JSON.parse(await readFile(new URL('./public/catalog.json', import.meta.url), 'utf8'));
const products = new Map(catalog.map(product => [product.id, product]));
const themes = [
  {
    id: 'night', name: 'Ночной лес', heading: 'Лес ближе,<br><em>чем кажется.</em>',
    intro: 'Сушёные грибы, грибная Сома, экстракты и продукты с пасеки. Выбирайте в нашей лавке в Челябинске.',
    featured: ['chanterelle', 'lions-capsules', 'reishi-capsules', 'ashwagandha-extract']
  },
  {
    id: 'grove', name: 'Лесная лавка', heading: 'Из леса<br><em>и с пасеки.</em>',
    intro: 'Грибное сырьё, капсулы, мёд и Паста Амосова. Соберите заказ для себя или в подарок.',
    featured: ['honey-sweet-clover', 'amosov-paste', 'lions-fruit', 'ivan-tea']
  },
  {
    id: 'atlas', name: 'Атлас грибов', heading: 'У каждого гриба<br><em>своя форма.</em>',
    intro: 'Плодовые тела, зерномицелий, капсулы и жидкие экстракты. Сравните формы, прежде чем выбрать.',
    featured: ['lions-fruit', 'mycelium-cordyceps', 'trametes-capsules', 'chaga-extract']
  }
];

const categoryLinks = [
  ['dry', 'Сушёные грибы', 'lions-fruit'],
  ['mycelium', 'Зерномицелий', 'mycelium-cordyceps'],
  ['capsules', 'Капсулы и экстракты', 'reishi-capsules'],
  ['soma', 'Грибная Сома', 'fungal-soma-trametes'],
  ['natural', 'Мёд и другое', 'honey-sweet-clover'],
  ['care', 'Наружный уход', 'fir-scrub-soap']
];

const categories = `<section class="preview-categories wrap" aria-labelledby="preview-category-title">
  <h2 id="preview-category-title">Выберите категорию</h2>
  <div class="preview-category-grid">
    ${categoryLinks.map(([id, name, product]) => `<a class="preview-category" data-category="${id}" href="#catalog">
      <img src="${products.get(product).image}" width="200" height="160" alt="" decoding="async">
      <span>${name} <span aria-hidden="true">↗</span></span>
    </a>`).join('\n    ')}
  </div>
</section>`;

const guide = `<section class="preview-guide wrap section" aria-labelledby="preview-guide-title">
  <div class="preview-guide-inner">
    <div><h2 id="preview-guide-title">В какой форме<br>бывают грибы</h2><p>Один вид может быть представлен в нескольких форматах.</p></div>
    <dl>
      <div><dt>Плодовое тело</dt><dd>Часть гриба, которую сушат и продают целиком или в молотом виде.</dd></div>
      <div><dt>Зерномицелий</dt><dd>Грибница, выращенная на зерновой основе.</dd></div>
      <div><dt>Экстракт</dt><dd>Концентрат из грибного сырья. В каталоге есть жидкие и капсулированные формы.</dd></div>
    </dl>
  </div>
</section>`;

function replaceRequired(html, pattern, replacement) {
  if (!html.match(pattern)) throw new Error(`Missing preview template anchor: ${pattern}`);
  return html.replace(pattern, replacement);
}

const output = new URL('./public/designs/', import.meta.url);
await mkdir(output, { recursive: true });
const pages = themes.map(theme => ({ theme, file: new URL(`${theme.id}.html`, output), homepage: false }));
pages.push({ theme: themes[0], file: new URL('./public/index.html', import.meta.url), homepage: true });
for (const { theme, file, homepage } of pages) {
  for (const id of theme.featured) {
    if (!products.has(id)) throw new Error(`Missing featured product: ${id}`);
  }

  const switcher = `<nav class="preview-switch wrap" aria-label="Варианты оформления">
    <a class="preview-original" href="/designs/classic.html">Прежняя главная <span aria-hidden="true">↗</span></a>
    <div>${themes.map(option => `<a href="/designs/${option.id}.html"${option === theme ? ' aria-current="page"' : ''}>${option.name}</a>`).join('')}</div>
  </nav>`;

  const hero = `<section class="preview-hero" aria-labelledby="preview-title">
    <picture class="preview-hero-image" aria-hidden="true">
      <source media="(max-width: 760px)" srcset="/designs/art/${theme.id}-mobile.jpg">
      <img src="/designs/art/${theme.id}.jpg" width="1680" height="720" alt="" fetchpriority="high">
    </picture>
    <div class="preview-hero-inner wrap">
      <div class="preview-hero-copy">
        <p class="preview-kicker">Грибная лавка · Челябинск</p>
        <h1 id="preview-title">${theme.heading}</h1>
        <p class="preview-intro">${theme.intro}</p>
        <a class="button primary preview-cta" href="#catalog">Выбрать в каталоге <span aria-hidden="true">↗</span></a>
        <p class="preview-proof">${catalog.length} товаров <span aria-hidden="true">·</span> Доставка по России</p>
      </div>
    </div>
  </section>`;

  let html = source;
  if (homepage) {
    html = replaceRequired(html, /\n  <meta name="robots" content="noindex,follow">/, '');
    html = replaceRequired(html, /<meta name="theme-color" content="[^"]+">/, '<meta name="theme-color" content="#091b19">');
  } else {
    html = replaceRequired(html, /<title>[^<]+<\/title>/, `<title>${theme.name} · МухоморыЧ</title>`);
    html = replaceRequired(html, /<meta property="og:title" content="[^"]+">/, `<meta property="og:title" content="${theme.name} · МухоморыЧ">`);
    html = replaceRequired(html, /<meta property="og:url" content="[^"]+">/, `<meta property="og:url" content="https://grib.info/designs/${theme.id}.html">`);
    html = replaceRequired(html, /\s*<script src="\/metrika\.js[^<]+<\/script>/, '');
    html = replaceRequired(html, /\s*<!-- Yandex\.Metrika counter -->[\s\S]*?<!-- \/Yandex\.Metrika counter -->/, '');
    html = replaceRequired(html, /<header class="header">/, `${switcher}\n  <header class="header">`);
  }
  html = replaceRequired(html, /<meta property="og:image" content="[^"]+">/, `<meta property="og:image" content="https://grib.info/designs/art/${theme.id}.jpg">`);
  html = replaceRequired(html, /<body>/, `<body class="design-preview theme-${theme.id}">`);
  html = replaceRequired(html, /<script defer src="\/app\.js\?[^\"]+"><\/script>/, '<link rel="stylesheet" href="/designs/preview.css?v=1"><script defer src="/app.js?v=20261203-previews"></script>');
  html = replaceRequired(html, / aria-current="page"(?=>Каталог<\/a>)/, '');
  html = replaceRequired(html, /<section class="hero wrap">[\s\S]*?<div class="values wrap"[^>]*>[^\n]+/, `${hero}\n  ${categories}`);
  html = replaceRequired(html, /<div class="section-head"><div><p class="eyebrow">Наша продукция[^\r\n]+/, '<div class="section-head preview-catalog-heading"><h2>Каталог лавки</h2><p>Ищите по названию или выберите категорию.</p></div>');
  html = replaceRequired(html, /<div id="catalog-empty"/, `<div class="preview-more"><button type="button" class="button secondary" data-show-all="${theme.featured.join(' ')}" hidden>Показать весь каталог <span aria-hidden="true">↓</span></button></div>\n      <div id="catalog-empty"`);
  if (theme.id === 'atlas') html = replaceRequired(html, /<section class="about section"/, `${guide}\n    <section class="about section"`);
  await writeFile(file, html.trimEnd() + '\n');
}
