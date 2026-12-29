import { expect, test, type Locator } from '@playwright/test'
import { chats, createGroup, newUser, openChat, send, startDirectChat } from './helpers.ts'

const hue = (element: Locator) =>
  element.evaluate((el) => getComputedStyle(el).getPropertyValue('--hue'))

test('a person or group has one colour everywhere', async ({ browser }) => {
  const [alice, bob] = await Promise.all([newUser(browser, 'Alice'), newUser(browser, 'Bob')])
  const { page } = alice
  const chat = (name: string) => page.getByRole('region', { name })
  const inHeader = (name: string) => chat(name).locator('header [data-slot=avatar]')
  const inList = (name: string) =>
    chats(alice).getByRole('link', { name }).locator('[data-slot=avatar]')

  // Bob's colour is the one he sees on his own profile.
  await startDirectChat(alice, bob)
  await send(alice, 'Hello')
  await bob.page.getByRole('button', { name: 'Settings' }).click()
  const bobs = await hue(bob.page.locator('main [data-slot=avatar]').first())
  expect(bobs).not.toBe('')
  expect(await hue(chat('Bob'))).toBe(bobs)
  expect(await hue(inHeader('Bob'))).toBe(bobs)
  expect(await hue(inList('Bob'))).toBe(bobs)

  // A group keeps its colour when it is renamed.
  await createGroup(alice, 'Launch team', [bob])
  const groups = await hue(chat('Launch team'))
  await page.getByRole('button', { name: 'Chat details' }).click()
  await page.getByLabel('Group name').fill('Rocket club')
  await page.getByRole('button', { name: 'Save' }).click()
  await page.getByRole('button', { name: 'Close' }).click()
  await openChat(alice, 'Rocket club')
  expect(await hue(chat('Rocket club'))).toBe(groups)
  expect(await hue(inHeader('Rocket club'))).toBe(groups)
  expect(await hue(inList('Rocket club'))).toBe(groups)
})
