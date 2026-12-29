import { expect, test, type Browser } from '@playwright/test'
import { messages, newUser, startDirectChat } from './helpers.ts'

async function openForm(browser: Browser) {
  const [alice, bob] = await Promise.all([newUser(browser, 'Alice'), newUser(browser, 'Bob')])
  await startDirectChat(alice, bob)
  const { page } = alice
  return {
    alice,
    page,
    field: page.getByRole('textbox', { name: 'Message', exact: true }),
    button: page.getByRole('button', { name: 'Add emoji' }),
    search: page.getByRole('searchbox', { name: 'Search emoji' }),
  }
}

test('emoji are added at the cursor', async ({ browser }) => {
  const { alice, page, field, button, search } = await openForm(browser)
  const outside: string[] = []
  page.on('request', (request) => {
    if (request.url().includes('jsdelivr')) outside.push(request.url())
  })

  await field.pressSequentially('Hi !')
  await page.keyboard.press('ArrowLeft')
  await button.click()
  await expect(search).toBeFocused()
  await search.fill('fire')
  await page.getByRole('gridcell', { name: 'Fire', exact: true }).click()
  await expect(field).toHaveValue('Hi 🔥!')

  // The picker stays open, and works with the keyboard alone.
  await search.fill('unicorn')
  await expect(page.getByRole('gridcell', { name: 'Unicorn', exact: true })).toBeVisible()
  await search.press('Enter')
  await expect(field).toHaveValue('Hi 🔥🦄!')

  // Closing it returns to the text, right after the last emoji.
  await page.keyboard.press('Escape')
  await expect(search).toHaveCount(0)
  await expect(field).toBeFocused()
  await page.keyboard.press('Backspace')
  await page.keyboard.type(' ok')
  await expect(field).toHaveValue('Hi 🔥 ok!')
  await page.keyboard.press('Enter')
  await expect(messages(alice).getByText('Hi 🔥 ok!')).toBeVisible()
  await expect(field).toHaveValue('')
  expect(outside).toEqual([])
})

test('the skin tone is remembered', async ({ browser }) => {
  const { page, field, button, search } = await openForm(browser)
  await button.click()
  await page.getByRole('button', { name: 'Change skin tone' }).click()
  await page.keyboard.press('Escape')

  await button.click()
  await search.fill('waving hand')
  await page.getByRole('gridcell', { name: /^Waving hand/ }).click()
  await expect(field).toHaveValue('👋🏻')
})

test('the picker can be retried when it does not load', async ({ browser }) => {
  const { page, button } = await openForm(browser)
  await page.route('**/emoji/**', (route) => route.abort())
  await button.click()
  await expect(page.getByText('Emoji could not be loaded')).toBeVisible()

  await page.unroute('**/emoji/**')
  await page.getByRole('button', { name: 'Try again' }).click()
  await expect(page.getByRole('gridcell', { name: 'Grinning face', exact: true })).toBeVisible()
})
