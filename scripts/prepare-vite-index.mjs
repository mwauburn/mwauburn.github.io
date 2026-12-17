import { writeFileSync } from 'node:fs';

writeFileSync(
  'index.html',
  `<!doctype html>
<html lang="en">
  <head>
    <script async src="https://www.googletagmanager.com/gtm.js?id=G-TJKML4CCZZ"></script>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
    </script>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/png" sizes="512x512" href="/leo.png" />
    <meta name="google-site-verification" content="6e48rTYtvhBK563I3v5qRvbLWkQeEZTnK-sJFV2eevY" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Awais Ahmad | Professional App Developer</title>
    <script async preferred-sources-control="manual" src="https://news.google.com/swg/js/v1/publisher.js"></script>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`
);
