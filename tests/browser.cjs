// Run against a locally served checkout. See README for setup.
const {chromium} = require('playwright');
const assert = require('node:assert/strict');
const path = require('node:path');
const base = process.env.TEST_URL || 'http://127.0.0.1:8741/urban-bites-cafe/';

async function run() {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || undefined
  });
  try {
    for (const width of [1440, 390, 320, 820]) {
      const page = await browser.newPage({viewport: {width, height: width > 800 ? 900 : 844}, reducedMotion:'reduce'});
      const errors = [];
      page.on('pageerror', e => errors.push(e.message));
      page.on('response', r => { if (r.status() >= 400) errors.push(r.url()); });
      for (const name of ['index','about','menu','gallery','reservations','contact']) {
        await page.goto(base + name + '.html');
        assert.equal(await page.locator('h1').count(), 1);
        assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), name + ' overflow at ' + width);
        await page.evaluate(async () => {
          for (const img of document.images) if (img.getAttribute('src')) {
            img.loading = 'eager';
            await img.decode();
          }
        });
        if (process.env.SCREENSHOTS && name === 'index') {
          await page.screenshot({path:path.join(process.env.SCREENSHOTS,'home-' + width + '.png')});
        }
      }
      await page.locator('summary').first().click();
      assert(await page.locator('details').first().evaluate(el => el.open));
      if (width <= 800) await page.locator('#menu-toggle').click();
      await page.getByRole('navigation').getByText('Food Menu').click();
      await page.getByRole('button',{name:'Pasta',exact:true}).click();
      assert.equal(await page.locator('.food-card:visible').count(),2);
      await page.locator('#search').fill('burrata');
      assert.equal(await page.locator('.food-card:visible').count(),1);
      await page.locator('#search').fill('zzz');
      await page.locator('#reset').click();
      assert.equal(await page.locator('.food-card:visible').count(),6);
      await page.locator('[data-add=pesto]').click();
      await page.reload();
      await page.locator('#open-bag').click();
      await page.locator('[data-plus=pesto]').click();
      assert.match(await page.locator('.total').innerText(),/970/);
      await page.locator('[data-minus=pesto]').click();
      assert.equal(await page.locator('a[href*="wa.me"]').count(),0);
      await page.locator('#checkout').click();
      assert.match(await page.locator('#order-status').innerText(),/485/);
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('dialog[open]').count(),0);
      await page.goto(base + 'gallery.html');
      await page.locator('.shot').first().click();
      const first = await page.locator('#caption').innerText();
      await page.keyboard.press('ArrowRight');
      assert.notEqual(await page.locator('#caption').innerText(),first);
      await page.locator('#prev').click();
      assert.equal(await page.locator('#caption').innerText(),first);
      await page.keyboard.press('Escape');
      await page.goto(base + 'reservations.html');
      await page.locator('[name=name]').fill('Demo Guest');
      await page.locator('[name=email]').fill('guest@example.test');
      await page.locator('[name=date]').fill('2000-01-01');
      await page.locator('[name=time]').selectOption('18:00');
      await page.locator('form button').click();
      assert.equal(await page.locator('#form-status').innerText(),'');
      await page.locator('[name=date]').fill('2099-10-10');
      await page.locator('form button').click();
      assert.match(await page.locator('#form-status').innerText(),/No table has been booked/);
      await page.goto(base + 'contact.html');
      await page.locator('[name=name]').fill('Demo Guest');
      await page.locator('[name=email]').fill('invalid');
      await page.locator('[name=message]').fill('Demo message');
      await page.locator('form button').click();
      assert.equal(await page.locator('#form-status').innerText(),'');
      await page.locator('[name=email]').fill('guest@example.test');
      await page.locator('form button').click();
      assert.match(await page.locator('#form-status').innerText(),/No message was sent/);
      // Intercept both integration settings and the map. No external request is sent.
      await page.route('**/assets/js/config.js', route => route.fulfill({contentType:'text/javascript',body:
        "const cafeConfig={whatsappNumber:'12025550123',googleMapsEmbedUrl:'https://www.google.com/maps/embed?pb=test'};"}));
      await page.route('https://www.google.com/maps/embed?pb=test',route => route.fulfill({body:'Map fixture'}));
      await page.reload();
      assert.equal(await page.locator('#map iframe').count(),1);
      await page.goto(base + 'menu.html');
      await page.locator('[data-add=pesto]').click();
      await page.locator('#open-bag').click();
      const share = new URL(await page.locator('a[href*="wa.me"]').getAttribute('href'));
      assert.equal(share.hostname,'wa.me');
      assert.match(share.searchParams.get('text'),/DEMONSTRATION ORDER[\s\S]*485/);
      assert.deepEqual(errors,[]);
      await page.close();
      console.log('Passed navigation, layout, assets, menu, cart, forms and gallery at ' + width + 'px');
    }
  } finally { await browser.close(); }
}
run().catch(error => {console.error(error);process.exitCode = 1;});
