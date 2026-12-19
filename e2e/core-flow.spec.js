import { expect, test } from '@playwright/test'

test('sign in, find a customer, open a product, sign out', async ({ page }) => {
  await page.goto('/customers')

  // Protected route: redirected to the login page first.
  await expect(page.getByRole('heading', { name: 'Sign in to NEXORA' })).toBeVisible()
  await page.getByRole('button', { name: 'Fill' }).click()
  await page.getByRole('button', { name: /sign in/i }).click()

  // Back on the page we originally asked for.
  await expect(page.getByRole('heading', { name: 'Customers', level: 1 })).toBeVisible()
  await page.getByRole('searchbox', { name: 'Search customers' }).fill('emily')
  await expect(page).toHaveURL(/q=emily/)
  await expect(page.getByRole('link', { name: /emily/i }).first()).toBeVisible()

  // Products page and a detail page.
  await page.getByRole('link', { name: 'Products' }).click()
  await page.getByRole('table').getByRole('link').first().click()
  await expect(page.getByRole('heading', { name: 'Reviews' })).toBeVisible()

  // Sign out returns to the login page.
  await page.getByRole('button', { name: /emily johnson/i }).click()
  await page.getByRole('menuitem', { name: 'Sign out' }).click()
  await expect(page.getByRole('heading', { name: 'Sign in to NEXORA' })).toBeVisible()
})
