import { expect, test, type Page } from '@playwright/test';

const submittedEntries = Array.from({ length: 3 }, (_, index) => ({
  id: `submitted-${index}`,
  name: `Test contributor ${index + 1}`,
  role: 'Test role',
  company: 'Test organization',
  quote: `Test-only carousel entry ${index + 1}.`,
  avatarUrl: '/brand/avatar.png',
}));

const legacyDemoNames = [
  'Dr. Amara Osei',
  'Marcus Chen',
  'Sarah Kimani',
  'Prof. James Ndlovu',
  'Elena Rodriguez',
];

async function seedSubmittedEntries(page: Page) {
  await page.addInitScript((entries) => {
    localStorage.setItem('ode-testimonials', JSON.stringify(entries));
  }, submittedEntries);
}

test('reduced motion stops autoplay while previous and next still work', async ({
  page,
}) => {
  await seedSubmittedEntries(page);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.install();
  await page.goto('/');
  const track = page.locator('.testimonials-track');
  await expect(track).toBeVisible();
  await page.getByRole('heading', { level: 1 }).hover();

  const initial = await track.evaluate((element) => element.style.transform);
  await page.clock.runFor(4000);
  await expect(track).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
  expect(await track.evaluate((element) => element.style.transform)).toBe(
    initial,
  );

  await page.getByRole('button', { name: 'Previous testimonials' }).click();
  await expect(track).not.toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
  const previous = await track.evaluate((element) => element.style.transform);
  await page.getByRole('heading', { level: 1 }).hover();
  await page.clock.runFor(4000);
  expect(await track.evaluate((element) => element.style.transform)).toBe(
    previous,
  );

  await page.getByRole('button', { name: 'Next testimonials' }).click();
  await expect(track).toHaveCSS('transform', 'matrix(1, 0, 0, 1, 0, 0)');
});

test('autoplay responds to motion preference changes without a reload', async ({
  page,
}) => {
  await seedSubmittedEntries(page);
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.clock.install();
  await page.goto('/');
  const track = page.locator('.testimonials-track');
  await expect(track).toBeVisible();
  await page.getByRole('heading', { level: 1 }).hover();
  const moving = await track.evaluate((element) => element.style.transform);
  await page.clock.runFor(1000);
  expect(await track.evaluate((element) => element.style.transform)).not.toBe(
    moving,
  );

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.runFor(100);
  const stopped = await track.evaluate((element) => element.style.transform);
  await page.clock.runFor(2000);
  expect(await track.evaluate((element) => element.style.transform)).toBe(
    stopped,
  );

  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.clock.runFor(1000);
  expect(await track.evaluate((element) => element.style.transform)).not.toBe(
    stopped,
  );
});

test('fresh visitors see only a working experience CTA', async ({ page }) => {
  await page.goto('/');
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('ode-testimonials')))
    .toBe('[]');
  await expect(page.locator('.testimonial-card')).toHaveCount(0);
  await expect(page.locator('.testimonials-track')).toHaveCount(0);
  await expect(page.getByText('REAL VOICES', { exact: true })).toHaveCount(0);
  await expect(
    page.getByRole('heading', { name: /Trusted by teams/ }),
  ).toHaveCount(0);
  for (const name of legacyDemoNames) {
    await expect(page.getByText(name, { exact: true })).toHaveCount(0);
  }
  await page.getByRole('button', { name: 'Share Your Experience' }).click();
  const dialog = page.getByRole('dialog', { name: 'Share Your Experience' });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText(
    'Your entry stays in this browser. It is not sent to ODE or published.',
  );
  await expect(dialog.locator('.photo-upload-preview img')).toHaveAttribute(
    'alt',
    '',
  );
  await page.keyboard.press('Escape');
  await page.reload();
  await expect(page.locator('.testimonial-card')).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: 'Share Your Experience' }),
  ).toBeVisible();
});

for (const keepSubmission of [false, true]) {
  test(`legacy demo entries are removed${keepSubmission ? ' while preserving submissions' : ''}`, async ({
    page,
  }) => {
    const savedEntries = keepSubmission ? [submittedEntries[0]] : [];
    const legacyEntries = legacyDemoNames.map((name, index) => ({
      ...submittedEntries[0],
      id: String(index + 1),
      name,
      quote: 'Legacy demo quote.',
    }));
    await page.addInitScript(
      (entries) => {
        if (localStorage.getItem('ode-testimonials') === null) {
          localStorage.setItem('ode-testimonials', JSON.stringify(entries));
        }
      },
      [...legacyEntries, ...savedEntries],
    );
    await page.goto('/');
    await expect
      .poll(() =>
        page.evaluate(() =>
          JSON.parse(localStorage.getItem('ode-testimonials') || 'null'),
        ),
      )
      .toEqual(savedEntries);
    for (const name of legacyDemoNames) {
      await expect(page.getByText(name, { exact: true })).toHaveCount(0);
    }
    await expect(page.locator('.testimonial-card')).toHaveCount(
      savedEntries.length * 3,
    );
    if (keepSubmission) {
      await expect(page.locator('.testimonial-card').first()).toContainText(
        savedEntries[0].quote,
      );
      await expect(
        page.getByText('They are not published to the website.'),
      ).toBeVisible();
      await expect(page.locator('.testimonial-avatar').first()).toHaveAttribute(
        'alt',
        '',
      );
    }
    await page.reload();
    await expect
      .poll(() =>
        page.evaluate(() =>
          JSON.parse(localStorage.getItem('ode-testimonials') || 'null'),
        ),
      )
      .toEqual(savedEntries);
    await expect(page.locator('.testimonial-card')).toHaveCount(
      savedEntries.length * 3,
    );
  });
}

test('invalid saved data does not restore fictional defaults', async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem('ode-testimonials', 'invalid JSON');
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'Share Your Experience' }).click();
  await expect(
    page.getByRole('dialog', { name: 'Share Your Experience' }),
  ).toBeVisible();
  await page.keyboard.press('Escape');
  await expect
    .poll(() => page.evaluate(() => localStorage.getItem('ode-testimonials')))
    .toBe('invalid JSON');
  await expect(page.locator('.testimonial-card')).toHaveCount(0);
  await expect(
    page.getByRole('button', { name: 'Share Your Experience' }),
  ).toBeVisible();
});

test('the form remains usable when browser storage is unavailable', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('Storage is unavailable', 'SecurityError');
      },
    });
  });
  await page.goto('/');
  await expect(page.locator('.testimonial-card')).toHaveCount(0);
  await page.getByRole('button', { name: 'Share Your Experience' }).click();
  const dialog = page.getByRole('dialog', { name: 'Share Your Experience' });
  await dialog.getByLabel('Name', { exact: false }).fill('Test contributor');
  await dialog.getByLabel('Email').fill('test@example.org');
  await dialog.getByLabel('Your Experience').fill('Test-only local entry.');
  await dialog.getByRole('button', { name: 'Submit Testimonial' }).click();
  await expect(dialog).not.toBeVisible();
  await expect(page.locator('.testimonial-card').first()).toContainText(
    'Test-only local entry.',
  );
  expect(errors).toEqual([]);
});

test('mixed cached entries preserve valid submissions and their photos', async ({
  page,
}) => {
  const photo =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aFOsAAAAASUVORK5CYII=';
  const valid = [
    { ...submittedEntries[0], avatarUrl: photo },
    submittedEntries[1],
  ];
  const malformed = [
    null,
    42,
    false,
    'not a testimonial',
    [],
    {},
    { ...submittedEntries[0], id: undefined },
    { ...submittedEntries[0], name: '   ' },
    ...['id', 'name', 'role', 'company', 'quote', 'avatarUrl'].map((key) => ({
      ...submittedEntries[0],
      [key]: { invalid: true },
    })),
  ];
  const legacy = legacyDemoNames.map((name, index) => ({
    ...submittedEntries[0],
    id: String(index + 1),
    name,
  }));
  await page.addInitScript(
    (entries) => {
      if (localStorage.getItem('ode-testimonials') === null) {
        localStorage.setItem('ode-testimonials', JSON.stringify(entries));
      }
    },
    [malformed[0], valid[0], ...legacy, ...malformed.slice(1), valid[1]],
  );
  await page.goto('/');
  await expect
    .poll(() =>
      page.evaluate(() =>
        JSON.parse(localStorage.getItem('ode-testimonials') || 'null'),
      ),
    )
    .toEqual(valid);
  await expect(page.locator('.testimonial-card')).toHaveCount(6);
  await expect(page.locator('.testimonial-avatar').first()).toHaveAttribute(
    'src',
    photo,
  );
  for (const name of legacyDemoNames) {
    await expect(page.getByText(name, { exact: true })).toHaveCount(0);
  }
  await page.reload();
  await expect(page.locator('.testimonial-card')).toHaveCount(6);
  await expect(page.locator('.testimonial-avatar').first()).toHaveAttribute(
    'src',
    photo,
  );
  expect(
    await page.evaluate(() =>
      JSON.parse(localStorage.getItem('ode-testimonials') || 'null'),
    ),
  ).toEqual(valid);
});

for (const raw of ['null', '{}', '123', 'true', '"unexpected text"', '']) {
  test(`unexpected storage value ${JSON.stringify(raw)} stays untouched`, async ({
    page,
  }) => {
    await page.addInitScript((value) => {
      if (localStorage.getItem('ode-testimonials') === null) {
        localStorage.setItem('ode-testimonials', value);
      }
    }, raw);
    await page.goto('/');
    await page.getByRole('button', { name: 'Share Your Experience' }).click();
    await expect(
      page.getByRole('dialog', { name: 'Share Your Experience' }),
    ).toBeVisible();
    expect(
      await page.evaluate(() => localStorage.getItem('ode-testimonials')),
    ).toBe(raw);
    expect(
      await page.evaluate(() =>
        localStorage.getItem('ode-testimonials-recovery'),
      ),
    ).toBeNull();
    await page.keyboard.press('Escape');
    await page.reload();
    await page.getByRole('button', { name: 'Share Your Experience' }).click();
    await expect(
      page.getByRole('dialog', { name: 'Share Your Experience' }),
    ).toBeVisible();
    expect(
      await page.evaluate(() => localStorage.getItem('ode-testimonials')),
    ).toBe(raw);
    await expect(page.locator('.testimonial-card')).toHaveCount(0);
  });
}

for (const raw of [
  'invalid JSON',
  JSON.stringify({ testimonials: [submittedEntries[0]] }),
]) {
  test(`a new submission preserves the original ${raw === 'invalid JSON' ? 'invalid JSON' : 'unexpected structure'} in recovery storage`, async ({
    page,
  }) => {
    await page.addInitScript((value) => {
      if (localStorage.getItem('ode-testimonials') === null) {
        localStorage.setItem('ode-testimonials', value);
      }
    }, raw);
    await page.goto('/');
    await page.getByRole('button', { name: 'Share Your Experience' }).click();
    const dialog = page.getByRole('dialog', { name: 'Share Your Experience' });
    expect(
      await page.evaluate(() => localStorage.getItem('ode-testimonials')),
    ).toBe(raw);
    await dialog.getByLabel('Name', { exact: false }).fill('Test contributor');
    await dialog.getByLabel('Email').fill('test@example.org');
    await dialog
      .getByLabel('Your Experience')
      .fill('Test-only recovery submission.');
    await dialog.getByRole('button', { name: 'Submit Testimonial' }).click();
    await expect(dialog).not.toBeVisible();
    await expect
      .poll(() =>
        page.evaluate(() => localStorage.getItem('ode-testimonials-recovery')),
      )
      .toBe(raw);
    const saved = await page.evaluate(() =>
      JSON.parse(localStorage.getItem('ode-testimonials') || 'null'),
    );
    expect(saved).toHaveLength(1);
    expect(saved[0]).toMatchObject({
      name: 'Test contributor',
      quote: 'Test-only recovery submission.',
      avatarUrl: '/brand/avatar.png',
    });
    await page.reload();
    await expect(page.locator('.testimonial-card')).toHaveCount(3);
    expect(
      await page.evaluate(() =>
        JSON.parse(localStorage.getItem('ode-testimonials') || 'null'),
      ),
    ).toEqual(saved);
    expect(
      await page.evaluate(() =>
        localStorage.getItem('ode-testimonials-recovery'),
      ),
    ).toBe(raw);
  });
}

test('saving never replaces an existing different recovery value', async ({
  page,
}) => {
  await page.addInitScript(() => {
    localStorage.setItem('ode-testimonials', 'current damaged value');
    localStorage.setItem(
      'ode-testimonials-recovery',
      'earlier recoverable value',
    );
  });
  await page.goto('/');
  await page.getByRole('button', { name: 'Share Your Experience' }).click();
  const dialog = page.getByRole('dialog', { name: 'Share Your Experience' });
  await dialog.getByLabel('Name', { exact: false }).fill('Test contributor');
  await dialog.getByLabel('Email').fill('test@example.org');
  await dialog.getByLabel('Your Experience').fill('Test-only in-memory entry.');
  await dialog.getByRole('button', { name: 'Submit Testimonial' }).click();
  await expect(dialog).not.toBeVisible();
  await expect(page.locator('.testimonial-card').first()).toContainText(
    'Test-only in-memory entry.',
  );
  expect(
    await page.evaluate(() => localStorage.getItem('ode-testimonials')),
  ).toBe('current damaged value');
  expect(
    await page.evaluate(() =>
      localStorage.getItem('ode-testimonials-recovery'),
    ),
  ).toBe('earlier recoverable value');
});

test('an explicitly empty saved array stays empty', async ({ page }) => {
  await page.addInitScript(() =>
    localStorage.setItem('ode-testimonials', '[]'),
  );
  await page.goto('/');
  await page.getByRole('button', { name: 'Share Your Experience' }).click();
  await expect(
    page.getByRole('dialog', { name: 'Share Your Experience' }),
  ).toBeVisible();
  await expect(page.locator('.testimonial-card')).toHaveCount(0);
  expect(
    await page.evaluate(() => localStorage.getItem('ode-testimonials')),
  ).toBe('[]');
});
