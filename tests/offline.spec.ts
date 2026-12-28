import { expect, test } from '@playwright/test'
import { messages, newUser, openChat, send, startDirectChat } from './helpers.ts'

test('nothing is lost while offline', async ({ browser }) => {
  const [alice, bob] = await Promise.all([newUser(browser, 'Alice'), newUser(browser, 'Bob')])
  await startDirectChat(alice, bob)
  await send(alice, 'First')
  await openChat(bob, 'Alice')
  await expect(messages(bob).getByText('First')).toBeVisible()

  await bob.page.context().setOffline(true)
  await send(alice, 'Sent while Bob was away')
  await expect(messages(alice).getByText('Sent while Bob was away')).toBeVisible()

  // Bob's own message fails, stays on screen, and can be sent again.
  await send(bob, 'Written offline')
  await expect(bob.page.getByText('Not sent.')).toBeVisible()

  await bob.page.context().setOffline(false)
  await expect(messages(bob).getByText('Sent while Bob was away')).toBeVisible({ timeout: 25_000 })
  await bob.page.getByRole('button', { name: 'Send again' }).click()
  await expect(messages(alice).getByText('Written offline')).toBeVisible()
  await expect(messages(alice).getByText('Written offline')).toHaveCount(1)

  // Live updates work again after reconnecting.
  await send(alice, 'Welcome back')
  await expect(messages(bob).getByText('Welcome back')).toBeVisible()
})
