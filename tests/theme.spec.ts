import { expect, test } from '@playwright/test'
import { newUser } from './helpers.ts'

test('the theme can be chosen and is remembered', async ({ browser }) => {
  const { page } = await newUser(browser, 'Tess')
  const root = page.locator('html')
  const option = (name: string) => page.getByRole('button', { name, exact: true })

  // System is the default and follows the device.
  await page.getByRole('button', { name: 'Settings' }).click()
  await expect(option('System')).toHaveAttribute('aria-pressed', 'true')
  await expect(root).not.toHaveClass('dark')
  await page.emulateMedia({ colorScheme: 'dark' })
  await expect(root).toHaveClass('dark')

  // A choice wins over the device, also after a reload.
  await option('Light').click()
  await expect(root).not.toHaveClass('dark')
  await page.emulateMedia({ colorScheme: 'light' })
  await option('Dark').click()
  await page.reload()
  await expect(root).toHaveClass('dark')
  await expect(option('Dark')).toHaveAttribute('aria-pressed', 'true')

  // Other open tabs change too.
  const other = await page.context().newPage()
  await other.goto('/settings')
  await other.getByRole('button', { name: 'Light', exact: true }).click()
  await expect(root).not.toHaveClass('dark')
  await expect(option('Light')).toHaveAttribute('aria-pressed', 'true')
})
