import { expect, test } from '@playwright/test'
import { chats, createGroup, messages, newUser, openChat, send } from './helpers.ts'

test('a removed member stops receiving messages', async ({ browser }) => {
  const [alice, bob, carol] = await Promise.all([
    newUser(browser, 'Alice'),
    newUser(browser, 'Bob'),
    newUser(browser, 'Carol'),
  ])
  await createGroup(alice, 'Launch team', [bob, carol])
  await Promise.all([openChat(bob, 'Launch team'), openChat(carol, 'Launch team')])

  await send(alice, 'Welcome everyone')
  await expect(messages(bob).getByText('Welcome everyone')).toBeVisible()
  await expect(messages(carol).getByText('Welcome everyone')).toBeVisible()

  const received: string[] = []
  carol.page.on('websocket', (socket) =>
    socket.on('framereceived', ({ payload }) => received.push(String(payload))),
  )

  await alice.page.getByRole('button', { name: 'Chat details' }).click()
  await alice.page.getByRole('button', { name: 'Manage Carol' }).click()
  await alice.page.getByRole('menuitem', { name: 'Remove from group' }).click()
  await alice.page.getByRole('button', { name: 'Remove', exact: true }).click()
  await expect(alice.page.getByRole('heading', { name: 'Members (2)' })).toBeVisible()
  await alice.page.getByRole('button', { name: 'Close' }).click()

  // Carol is taken out of the chat straight away.
  await expect(carol.page.getByText('You are no longer in that group.')).toBeVisible()
  await expect(chats(carol).getByText('Launch team')).toHaveCount(0)

  await send(alice, 'Carol should not see this')
  await expect(messages(bob).getByText('Carol should not see this')).toBeVisible()
  await expect(chats(carol).getByText('Launch team')).toHaveCount(0)
  expect(received.join()).not.toContain('Carol should not see this')

  // The address does not work for her either.
  const path = new URL(alice.page.url()).pathname
  await carol.page.goto(path)
  await expect(carol.page.getByText('This chat does not exist')).toBeVisible()
})
