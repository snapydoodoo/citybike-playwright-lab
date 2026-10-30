const { test, expect } = require('@playwright/test');

// MISSION 3 — Reservation API contract

test('invalid email blocks reservation', async ({ page }) => {
  // Count any POST that reaches /api/reservations
  let postCount = 0;
  await page.route('**/api/reservations', async route => {
    postCount++;
    await route.continue();
  });

  await page.goto('/');
  await page.getByRole('button', { name: 'Reserve at Central Square' }).click();
  await page.getByLabel('Email address').fill('not-an-email');
  await page.getByRole('button', { name: 'Confirm reservation' }).click();

  // Visible error, and nothing was sent to the backend
  await expect(page.getByText('Enter a valid email address.')).toBeVisible();
  expect(postCount).toBe(0);
});

test('reservation sends correct payload and confirms booking', async ({ page }) => {
  let payload;
  await page.route('**/api/reservations', async route => {
    payload = route.request().postDataJSON();
    await route.fulfill({
      status: 201,
      contentType: 'application/json',
      body: JSON.stringify({ reservationId: 'CB-DEMO-777' })
    });
  });

  await page.goto('/');
  await page.getByRole('button', { name: 'Reserve at Central Square' }).click();
  await page.getByLabel('Email address').fill('student@example.com');
  await page.getByRole('button', { name: 'Confirm reservation' }).click();

  // The UI shows the mocked ID
  await expect(page.getByText('Reservation confirmed: CB-DEMO-777')).toBeVisible();

  // The request body had the right data
  expect(payload).toEqual({ stationId: 'central', email: 'student@example.com' });
});