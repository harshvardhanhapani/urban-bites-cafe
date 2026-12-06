# Urban Bites Café 3.0

A six-page restaurant portfolio built with HTML5, CSS and vanilla JavaScript. The café is fictional. Its prices and dishes are sample content. The order, booking and enquiry flows can be tried without creating an account, entering payment information or contacting a business.

## Portfolio description

I designed and built Urban Bites Café 3.0 to show prospective restaurant clients how a website can take a guest from discovering a signature dish to exploring a menu or requesting a table. The visual identity pairs forest green and cream with brass details, editorial typography and licensed food photography. The mobile experience includes searchable dishes, a persistent demo bag and a reservation preview. The site runs on static hosting and can be adapted for a client with verified contact and location details.

## Review locally

Open `index.html` directly for a first look. For a consistent storage origin and a preview matching GitHub Pages, run the following **from the parent directory of this checkout**.

```sh
python3 -m http.server 8741 --bind 127.0.0.1
```

Open [the local café](http://127.0.0.1:8741/urban-bites-cafe/). Stop the server with Ctrl+C. The website itself has no package installation or build requirement.

## Try the guest journey

1. From Home, choose **Explore the menu**. Select **Pasta**, then search for **burrata**. Search and category filters apply together.
2. Add a dish and open the bag in the navigation bar. Adjust the quantity, navigate to another page, and reopen the bag. Completing a demo order clears the bag and displays the total.
3. On Gallery, open a photograph, move between images using the on-screen controls or arrow keys, then press Escape.
4. On Reservations, choose a future local date and time. On Contact Us, enter a name, email and message. Both forms validate in the browser and display an inline result. Form details are never saved or transmitted by the site.
5. On a narrow screen, use the navigation toggle. Keyboard users can skip the navigation, operate dialogs and expand the FAQs. The site honours reduced-motion preferences.

## Source layout

| Path | Purpose |
| --- | --- |
| Six root HTML files | Ready-to-serve pages with crawlable headings, menu content, titles, descriptions and internal links |
| `assets/css/site.css` | Theme, component styles, motion preferences and responsive layouts |
| `assets/js/site.js` | Menu filters, browser-local cart, dialogs, forms and optional integrations |
| `assets/js/config.js` | Optional WhatsApp recipient and map URL |
| `assets/js/menu-data.js` | Generated browser copy of the menu |
| `assets/images/` | Locally served WebP photography |
| `tools/menu.json` | Menu source, including prices in whole Indian rupees |
| `tools/render.py` | Shared layout, page content and HTML generation |
| `tests/browser.cjs` | Repeatable desktop and mobile browser checks |

For content changes, edit the source in `tools/` and run `python3 tools/render.py` from the repository root. Include the generated files in the same change. The first three dishes are featured on Home. Keep dish IDs stable because the demo bag stores IDs and quantities in local storage. CSS, interactions and configuration can be edited directly. Photo sources and licence details are in [PHOTO-CREDITS.md](PHOTO-CREDITS.md).

## Configure optional integrations

Edit `assets/js/config.js`. Both values default to empty strings.

- **WhatsApp ordering.** Set `whatsappNumber` to a verified, authorised restaurant number, formatted as international digits without punctuation. A nonempty bag then offers **Open WhatsApp demo**. The guest can review a prefilled message with quantities, line totals and the demo total before deciding whether to send it. The local order completion button works independently.
- **Google Maps.** In Google Maps, choose a verified location and use **Share → Embed a map → Copy HTML**. Copy only the iframe's HTTPS `src` value, beginning with `https://www.google.com/maps/embed?pb=`, into `googleMapsEmbedUrl`. If copying from escaped HTML, decode `&amp;` to `&`. The Contact page loads this map when configured. With the field blank, the page displays the fictional location notice.

These integrations require no paid API or secret key. The public configuration file is visible to visitors. The project has no reservation inventory, payment processing, backend or email service.

## Browser checks

The included checks exercise all six pages at widths of 320, 390, 820 and 1440 pixels in Chromium. They cover overflow, photo decoding, navigation, combined filters, empty results, cart totals and persistence, gallery controls, FAQ expansion, invalid and valid forms, and both integration settings using local fixtures.

To reproduce, start the local server above and run these commands from the repository root. Playwright is an optional test dependency. Its browser download is only required for testing.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node tests/browser.cjs
```

Set `TEST_URL` to test a different base URL, including its trailing slash. Set `CHROME_PATH` to test with an existing Chrome executable. Set `SCREENSHOTS` to an existing directory to capture the homepage at each viewport.

## Deploy to GitHub Pages after review

1. Review the local files and test the site. Commit the approved source to the repository's `main` branch and push it to `harshvardhanhapani/urban-bites-cafe`.
2. In the repository's **Settings → Pages**, under **Build and deployment**, choose **Deploy from a branch**.
3. Select **main** and **/(root)**, then save. The checked-in HTML and local assets are the publishable site. The included `.nojekyll` file supports static serving.
4. Wait for the Pages deployment to complete. Open the URL reported by GitHub and repeat the guest journey above, including opening an interior page directly and reloading it.

See [GitHub's publishing-source instructions](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site).
