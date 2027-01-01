import { BRATISLAVA, expect, expectAccessible, test } from './test';

test.describe('online', () => {
  test.use({ serviceWorkers: 'block' });

  test('a visitor finds a town and learns what to look for', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveURL(/place/);
    await expectAccessible(page);

    await page.getByRole('searchbox').fill('Brat');
    await page.getByRole('link', { name: /Bratislava/ }).click();

    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Step outside/);
    await expect(page.locator('app-sky-view')).toBeVisible();
    await expect(page.locator('app-coming-nights li')).toHaveCount(5);
    await expect(page.locator('app-sky-events li').first()).toBeVisible();
    await expect(page.getByText('2026 YP2')).toBeVisible();
    await expect(page.locator('app-station-map section')).toBeVisible();
    await expect(page.getByText('Northern lights are possible.')).toBeVisible();
    await expectAccessible(page);

    // The town is remembered.
    await page.goto('/');
    await expect(page.getByRole('link', { name: /Bratislava.*change place/ })).toBeVisible();
  });

  test('another pass is chosen with the keyboard', async ({ page }) => {
    await page.goto(BRATISLAVA);
    const second = page.locator('app-pass-list button').nth(1);
    await second.focus();
    await page.keyboard.press('Enter');

    const time = await second.locator('time, span').first().innerText();
    await expect(page.locator('app-sky-view')).toContainText(time.trim());
    await expect(page.locator('main')).toContainText(`at ${time.trim()}`);
  });

  test('a pass goes into the calendar', async ({ page }) => {
    await page.goto(BRATISLAVA);
    await page.getByRole('button', { name: 'Add to calendar' }).first().click();
    await expect(page.getByRole('link', { name: 'Google' })).toHaveAttribute(
      'href',
      /^https:\/\/calendar\.google\.com\/.*dates=20261228T04/,
    );
    await expectAccessible(page);

    const download = page.waitForEvent('download');
    await page.getByRole('button', { name: 'Apple and others' }).click();
    expect((await download).suggestedFilename()).toMatch(/\.ics$/);
    await expect(page.getByRole('link', { name: 'Google' })).toBeHidden();
  });

  test('a pass is shared and opens again from its link', async ({ page, context }) => {
    // Without a share menu the link is copied, on every system the tests run on.
    await page.addInitScript(() => delete (Navigator.prototype as { share?: unknown }).share);
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto(BRATISLAVA);
    await page.locator('app-pass-list button').nth(1).click();
    await page.getByRole('button', { name: 'Share' }).click();
    await expect(page.getByText('Link copied')).toBeVisible();

    await page.goto(await page.evaluate(() => navigator.clipboard.readText()));

    await expect(page.locator('app-pass-list button').nth(1)).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  test('the sky map leads to a star', async ({ page }) => {
    await page.goto(BRATISLAVA);
    await page.getByRole('link', { name: 'Open the sky map' }).click();
    const map = page.getByRole('application');
    await expect(map).toHaveAccessibleName(/looking south/);
    await page.getByLabel('Time').fill('480');
    await page.getByRole('combobox', { name: 'Find' }).fill('sirus');
    await page.keyboard.press('Enter');

    await expect(page.locator('main')).toContainText('Star in the constellation Canis Major.');
    await expect(page.locator('main')).toContainText('At 00:03 halfway up in the south.');
    await expectAccessible(page);

    // The star is in the middle now. A tap beside it lets go, a tap on it takes it again.
    const { width, height } = (await map.boundingBox())!;
    await map.click({ position: { x: 5, y: height - 5 } });
    await expect(page.getByRole('heading', { name: 'Sirius' })).toBeHidden();
    await map.click({ position: { x: width / 2, y: height / 2 } });
    await expect(page.getByRole('heading', { name: 'Sirius' })).toBeVisible();

    await map.focus();
    for (let step = 0; step < 12; step++) await page.keyboard.press('ArrowRight');
    await expect(map).not.toHaveAccessibleName(/looking south,/);
  });

  test('the sky of a birthday is shared', async ({ page, context }) => {
    await page.addInitScript(() => delete (Navigator.prototype as { share?: unknown }).share);
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto(BRATISLAVA.replace('/?', '/sky?'));
    await page.getByRole('button', { name: 'Another day' }).click();
    await page.getByLabel('Date').fill('1999-08-11');
    await page.getByLabel('Hour and minute').fill('12:47');
    await expect(page.locator('main')).toContainText('11 August 1999');
    await expect(page.locator('main')).toContainText('By day the Sun hides the stars.');
    await expectAccessible(page);
    await page.getByRole('button', { name: 'Share' }).click();
    await expect(page.getByText('Link copied')).toBeVisible();

    await page.goto(await page.evaluate(() => navigator.clipboard.readText()));
    await expect(page.getByLabel('Time', { exact: true })).toHaveAttribute(
      'aria-valuetext',
      '12:47',
    );
    await page.getByRole('combobox', { name: 'Find' }).fill('sun');
    await expect(page.getByRole('option', { name: 'Sun' })).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(page.locator('main')).toContainText('Our star.');
  });

  test('a comet is found on the sky map', async ({ page }) => {
    await page.goto(BRATISLAVA.replace('/?', '/sky?'));
    await page.getByRole('combobox', { name: 'Find' }).fill('bok');
    await expect(page.getByRole('option', { name: 'Bok' })).toBeVisible();
    await page.keyboard.press('Enter');
    await expect(page.locator('main')).toContainText('too faint now, even for binoculars');
  });

  test('a strong flare leads to the spots of the Sun', async ({ page }) => {
    await page.goto(BRATISLAVA);
    await expect(page.locator('app-flare-warning')).toContainText('strength X1.2 on 26 December');
    await page.getByRole('link', { name: 'See the Sun today' }).click();
    await expect(page.locator('app-sun-picture')).toContainText('Group 4598: 4 spots');
    await expectAccessible(page);
  });

  test('a target for binoculars opens on the map at its best time', async ({ page }) => {
    await page.goto(BRATISLAVA);
    await page.getByRole('link', { name: /On the sky map.*Pleiades/ }).click();

    await expect(page.getByRole('heading', { name: 'Pleiades' })).toBeVisible();
    await expect(page.getByRole('combobox', { name: 'Find' })).toHaveValue('Pleiades');
    await page.getByRole('link', { name: 'Tonight' }).filter({ visible: true }).click();
    await expect(page.locator('app-sky-view')).toBeVisible();
  });

  test('the Moon is shown for tonight and for another day', async ({ page }) => {
    await page.goto(BRATISLAVA.replace('/?', '/moon?'));
    await expect(page.getByRole('heading', { name: 'Waning gibbous' })).toBeVisible();
    await expectAccessible(page);

    await page.getByRole('button', { name: /^Thursday 7 January/ }).click();
    await expect(page.getByRole('heading', { name: 'New moon' })).toBeVisible();
  });

  test('a place on the Moon leads to its globe', async ({ page }) => {
    await page.goto(BRATISLAVA.replace('/?', '/moon?'));
    await page.getByRole('button', { name: 'Tycho' }).click();
    await expect(page.locator('app-moon-guide')).toContainText('A young crater');
    await page.getByRole('link', { name: 'Turn the Moon yourself' }).click();

    const globe = page.getByRole('application');
    await expect(globe).toHaveAccessibleName(/Moon/);
    await expect(page.getByRole('heading', { name: /Tycho 85 km across/ })).toBeVisible();
    await expect(page.locator('.globe-mark-chosen span')).toBeVisible({ timeout: 20_000 });
    await expectAccessible(page);

    await page.getByRole('link', { name: 'Mars' }).click();
    await page.getByRole('combobox', { name: 'Find a place' }).fill('olimpus');
    await page.keyboard.press('Enter');
    await expect(page.locator('main')).toContainText('The tallest volcano known');
    await expect(page.locator('.globe-mark-chosen span')).toBeVisible({ timeout: 20_000 });
  });

  test('the photos of a landing open on the whole screen', async ({ page }) => {
    await page.goto('/explore?world=Moon&show=apollo-17');
    await expect(page.locator('main')).toContainText('Landed on 11 December 1972');
    const first = page.getByRole('button', { name: /Open the photo: Harrison Schmitt/ });
    await first.click();
    const photos = page.getByRole('dialog', { name: 'Apollo 17' });
    await expect(photos.getByText('1 of 3')).toBeInViewport();
    await expectAccessible(page);

    await photos.getByRole('button', { name: 'Next photo' }).click();
    await expect(photos.getByText('2 of 3')).toBeInViewport();
    await expect(photos.getByText('1 of 3')).not.toBeInViewport();
    await photos.getByRole('list').press('ArrowRight');
    await expect(photos.getByText('3 of 3')).toBeInViewport();
    await photos.getByRole('button', { name: 'Next photo' }).click();
    await expect(photos.getByText('1 of 3')).toBeInViewport();

    await page.keyboard.press('Escape');
    await expect(photos).toBeHidden();
    await expect(first).toBeFocused();
  });

  test('a pass is explained on the globe', async ({ page }) => {
    test.slow();
    await page.goto(BRATISLAVA);
    await page.getByRole('link', { name: 'On the globe' }).click();
    await expect(page.locator('main')).toContainText('It is night at your place', {
      // The passes are calculated while the globe is drawn, slowly without a graphics card.
      timeout: 20_000,
    });
    await expect(page.locator('.globe-mark-chosen span')).toBeVisible({ timeout: 20_000 });
    await expectAccessible(page);
    await page.getByRole('combobox', { name: 'Find a place' }).click();
    await expect(page.getByRole('listbox')).toContainText('Tonight in your sky');
  });

  test('layers of the globe are switched off and stay off', async ({ page }) => {
    // Two globes, drawn without a graphics card.
    test.slow();
    await page.goto('/explore?world=Earth');
    const cities = page.getByRole('checkbox', { name: 'City lights' });
    await expect(page.locator('main')).toContainText('The dots of light are towns.');
    await page.getByRole('button', { name: 'What to show' }).click();
    await expectAccessible(page);
    await cities.uncheck();
    await page.getByRole('checkbox', { name: 'Places worth knowing' }).uncheck();
    await expect(page.locator('main')).not.toContainText('The dots of light are towns.');
    await expect(page.locator('.globe-mark', { hasText: 'Baikonur' })).toHaveCount(0);

    await page.reload();
    await page.getByRole('button', { name: 'What to show' }).click();
    await expect(cities).not.toBeChecked();
    await expect(page.getByRole('checkbox', { name: 'Polar lights' })).toBeChecked();
  });

  test('the solar system runs through time', async ({ page }) => {
    await page.goto('/explore');
    await page.getByRole('link', { name: 'Planets' }).click();
    await page.getByRole('button', { name: 'Jupiter' }).click();
    await expect(page.locator('main')).toContainText('million km away');
    const drawing = await page.locator('app-planets polygon').last().boundingBox();
    expect(drawing!.width).toBeGreaterThan(200);
    const day = page.getByRole('slider', { name: 'Day' });
    await day.fill('365');
    await expect(page.locator('main')).toContainText('2027');
    await page.getByRole('button', { name: 'Let time run' }).click();
    await expect(day).not.toHaveValue('365');
    await page.getByRole('button', { name: 'Stop time' }).click();
    await page.getByRole('button', { name: 'Today' }).click();
    await expect(day).toHaveValue('0');
    await expectAccessible(page);
  });

  test('an eclipse is followed minute by minute', async ({ page }) => {
    await page.goto(BRATISLAVA);
    await page.getByRole('link', { name: 'See how it will look' }).click();
    await expect(page.getByRole('heading', { name: 'Partial solar eclipse' })).toBeVisible();
    await expect(page.locator('main')).toContainText('The Moon covers 47% of the Sun.');
    await expect(page.locator('main')).toContainText('only through eclipse glasses');
    await expectAccessible(page);

    const time = page.getByRole('slider', { name: 'Time' });
    await expect(time).toHaveAttribute('aria-valuetext', '11:18');
    await time.focus();
    await page.keyboard.press('Home');
    await expect(time).toHaveAttribute('aria-valuetext', '10:15');
    await expect(page.locator('main')).toContainText('covers less than 1% of the Sun');
    await page.getByRole('button', { name: 'Let time run' }).click();
    await expect(time).not.toHaveAttribute('aria-valuetext', '10:15');

    await page.getByRole('link', { name: /31 December 2028/ }).click();
    await expect(page).toHaveURL(/day=2028-12-31/);
    await expect(page.getByRole('heading', { name: 'Total lunar eclipse' })).toBeVisible();
    await expect(page.locator('main')).toContainText('glows red');
    await expectAccessible(page);
  });

  test('the space station crosses the Sun near a place', async ({ page }) => {
    await page.goto('/moon?name=Sydney&lat=-33.87&lon=151.21&tz=Australia%2FSydney');
    await page.getByRole('link', { name: /^Space station in front/ }).click();
    const list = page.getByRole('region', { name: 'The next two weeks' });
    const crossing = list.getByRole('button', { name: /Friday 1 January/ });
    await crossing.click();
    await expect(crossing).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByRole('heading', { name: 'In front of the Sun' })).toBeVisible();
    await expect(page.locator('main')).toContainText('30 km south-west of you');
    await expect(page.locator('main')).toContainText('Never look or point a camera at the Sun');
    await expect(page.getByRole('link', { name: 'Show the spot on a map' })).toHaveAttribute(
      'href',
      /mlat=-34\.0\d+&mlon=150\.9/,
    );
    await expectAccessible(page);
  });

  test('the list of the sky map waits for the stars', async ({ page, context }) => {
    let load!: () => void;
    const loading = new Promise<void>((resolve) => (load = resolve));
    await context.route('**/stars.json', async (route) => {
      await loading;
      await route.continue();
    });
    await page.goto(BRATISLAVA.replace('/?', '/sky?'));
    await page.getByLabel('Time').fill('480');
    const find = page.getByRole('combobox', { name: 'Find' });
    await expect(find).toBeDisabled();

    load();
    await find.fill('sirus');
    await page.keyboard.press('Enter');
    await expect(page.getByRole('heading', { name: 'Sirius' })).toBeVisible();
  });

  test('asteroids are filtered and compared', async ({ page }) => {
    await page.goto(BRATISLAVA);
    await page.getByRole('link', { name: 'All asteroids nearby' }).click();
    await expect(page.getByRole('heading', { name: 'Asteroids near the Earth' })).toBeVisible();
    await expect(page.getByRole('status')).toHaveText('2 asteroids');
    await expect(page.getByRole('heading', { name: '2026 YP2' })).toBeVisible();
    await expect(page.locator('main')).toContainText('Beside a bus 12 m long');
    await expectAccessible(page);

    await page.getByRole('button', { name: /^2024 RR14/ }).click();
    await expect(page.getByRole('heading', { name: '2024 RR14' })).toBeVisible();
    await expect(page.getByText('Beside the Eiffel Tower, 330 m high')).toBeInViewport();

    await page.getByLabel('Size').selectOption('From 100 m');
    await expect(page.getByRole('status')).toHaveText('1 asteroid');
    await page.getByRole('combobox', { name: 'Distance' }).selectOption('Closer than the Moon');
    await expect(page.locator('main')).toContainText('No asteroid fits.');

    await page.getByRole('combobox', { name: 'Distance' }).selectOption('Up to 20 Moon distances');
    await page.getByLabel('Size').selectOption('Any size');
    await page.getByLabel('When').selectOption('Already past');
    await expect(page.getByRole('link', { name: 'Its orbit at NASA' })).toHaveAttribute(
      'href',
      /sstr=893859$/,
    );
  });

  test('the pages are reached with the keyboard', async ({ page }) => {
    await page.goto(BRATISLAVA);
    await page.keyboard.press('Tab');
    await page.keyboard.press('Enter');
    await expect(page.locator('main')).toBeFocused();

    await page
      .getByRole('link', { name: 'About' })
      .filter({ visible: true })
      .first()
      .press('Enter');
    await expect(page.getByRole('heading', { name: 'How it works' })).toBeVisible();
    await expect(page.locator('main')).toBeFocused();
    await expectAccessible(page);
  });

  test('a seen pass is remembered', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-28T04:12:00Z'));
    await page.goto(BRATISLAVA);
    await page.getByRole('button', { name: 'I saw it' }).click();
    await page.reload();

    await expect(page.locator('app-sightings li')).toHaveText(/Space station/);
  });

  test('a light is recognized', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-28T07:00:00Z'));
    await page.goto(BRATISLAVA);
    await page.getByRole('link', { name: 'What was that light?' }).click();
    const answer = page.getByRole('region', { name: 'The answer' });
    await expect(answer).toContainText('Choose what it did');
    await expectAccessible(page);

    // The space station left the shadow in the east and sank there.
    await page.getByRole('radio', { name: 'Glided steadily' }).check();
    await page.getByLabel('When').fill('2026-12-28T05:12');
    await expect(answer).toContainText('Most likely');
    await expect(answer.getByRole('heading', { name: 'Space station' })).toBeVisible();
    await expect(answer.locator('app-sky-view')).toBeVisible();
    await expectAccessible(page);
    await page.screenshot({ path: 'test-results/light.png', fullPage: true });

    await page.getByLabel('Where you saw it').selectOption('in the north-west');
    await page.getByLabel('How high').selectOption('low');
    await expect(answer.getByRole('heading', { name: 'Space station' })).toBeHidden();

    await page.getByLabel('Where you saw it').selectOption('in the south-east');
    await page.getByRole('radio', { name: 'Stood still' }).check();
    await page.getByLabel('When').fill('2026-12-28T06:30');
    await expect(answer.getByRole('heading', { name: 'Venus' })).toBeVisible();
    await expect(answer).toContainText('Most likely');
    await expectAccessible(page);

    await page.getByLabel('When').fill('2026-12-20T06:30');
    await expect(answer).toContainText('Choose a time in the last two days.');
    await page.getByLabel('When').fill('2026-12-28T06:30');
    await answer.getByRole('link', { name: 'On the sky map' }).click();
    await expect(page.getByRole('heading', { name: 'Venus' })).toBeVisible();
  });

  test('a phone is led to the pass', async ({ page, context, isMobile }) => {
    test.skip(!isMobile, 'Computers do not offer it');
    await context.grantPermissions(['accelerometer', 'gyroscope', 'magnetometer']);
    await page.goto(BRATISLAVA);
    await page.getByRole('button', { name: 'Find it with your phone' }).click();
    await expect(page.getByRole('button', { name: 'Stop' })).toBeVisible();
    const point = (alpha: number, beta: number) =>
      page.evaluate(
        (angles) =>
          dispatchEvent(
            new DeviceOrientationEvent('deviceorientationabsolute', {
              ...angles,
              gamma: 0,
              absolute: true,
            }),
          ),
        { alpha, beta },
      );

    // The space station lights up in the east, halfway up.
    await point(0, 90);
    await expect(page.getByText('Turn right')).toBeVisible();
    await page.locator('app-pass-finder').screenshot({ path: 'test-results/finder.png' });
    await point(258, 90);
    await expect(page.getByText('Higher')).toBeVisible();
    await point(258, 128);
    await expect(page.getByText('Right there')).toBeVisible();
    await expectAccessible(page);
  });

  test('Slovak stays after a reload', async ({ page }) => {
    await page.goto(BRATISLAVA);
    await page.getByRole('button', { name: 'Slovenčina' }).click();
    await page.reload();

    await expect(page.locator('html')).toHaveAttribute('lang', 'sk');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/dnes|von/i);
    await expect(page.locator('app-sky-events li').first()).toBeVisible();
    await expectAccessible(page);
  });

  test('nothing is wider than a small phone', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    for (const path of [
      '/?',
      '/sky?',
      '/moon?',
      '/eclipses?',
      '/crossings?',
      '/asteroids?',
      '/light?',
      '/explore?',
      '/about?',
      '/place?',
    ]) {
      await page.goto(BRATISLAVA.replace('/?', path));
      await expect(page.locator('main')).toBeVisible();
      await page.waitForLoadState('networkidle');
      expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBe(320);
    }
  });

  test.describe('under clouds', () => {
    test.use({ cloudCover: 100 });

    test('the visitor stays in', async ({ page }) => {
      await page.goto(BRATISLAVA);

      await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Stay in/);
    });
  });
});

test('the night is still there without a connection', async ({ page, context }) => {
  await page.goto(BRATISLAVA);
  await page.evaluate(() => navigator.serviceWorker.ready);
  // The second visit goes through the service worker, which saves what it sees. On a real first
  // visit the page sends it a list, but the fixed clock leaves that list empty.
  await page.reload();
  await expect(page.locator('app-coming-nights li').first()).toBeVisible();

  await context.setOffline(true);
  await page.reload();

  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Step outside/);
  await expect(page.getByText('You are offline')).toBeVisible();

  await page.getByRole('link', { name: 'Open the sky map' }).click();
  await page.getByRole('combobox', { name: 'Find' }).fill('capella');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Capella' })).toBeVisible();
});
