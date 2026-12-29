import { expect, test } from '@playwright/test'
import { chats, messages, newUser, openChat, send, startDirectChat } from './helpers.ts'

/** A promise that is resolved by calling `open`. */
function gate() {
  let open!: () => void
  const opened = new Promise<void>((resolve) => (open = resolve))
  return { open, opened }
}

test('messages sent while a chat is loading are shown', async ({ browser }) => {
  const [alice, bob] = await Promise.all([newUser(browser, 'Alice'), newUser(browser, 'Bob')])
  await startDirectChat(alice, bob)
  await send(alice, 'First')
  await expect(chats(bob).getByText('First')).toBeVisible()

  // Bob's first load is answered before the next messages exist, but reaches him after them.
  const answered = gate()
  const release = gate()
  await bob.page.route(
    '**/rest/v1/messages?*',
    async (route) => {
      const response = await route.fetch()
      answered.open()
      await release.opened
      await route.fulfill({ response })
    },
    { times: 1 },
  )
  await openChat(bob, 'Alice')
  await answered.opened

  // One right away, and one when Bob is surely connected.
  await send(alice, 'Second')
  await expect(chats(bob).getByText('Second')).toBeVisible()
  await bob.page.waitForTimeout(1000)
  await send(alice, 'Third')
  await expect(chats(bob).getByText('Third')).toBeVisible()
  release.open()

  for (const text of ['First', 'Second', 'Third']) {
    await expect(messages(bob).getByText(text)).toHaveCount(1)
  }
})

test('a sent message is never shown twice', async ({ browser }) => {
  const [alice, bob] = await Promise.all([newUser(browser, 'Alice'), newUser(browser, 'Bob')])
  await startDirectChat(alice, bob)

  // The live copy arrives before the answer to the request that sent it.
  const release = gate()
  await alice.page.route('**/rest/v1/messages?*', async (route) => {
    if (route.request().method() !== 'POST') return route.fallback()
    const response = await route.fetch()
    await release.opened
    await route.fulfill({ response })
  })
  await send(alice, 'Only once')
  await expect(messages(alice).locator('time')).toBeVisible()
  expect(await messages(alice).getByText('Only once').count()).toBe(1)
  await expect(alice.page.getByText('Sending…')).toHaveCount(0)

  release.open()
  await expect(messages(alice).getByText('Only once')).toHaveCount(1)
})
