import { expect, test } from '@playwright/test'
import {
  createGroup,
  messages,
  newUser,
  openChat,
  send,
  startDirectChat,
  type User,
} from './helpers.ts'

const tick = (user: User, name: string) => messages(user).getByText(name, { exact: true })
const closeApp = (user: User) => user.page.goto('about:blank')
const openApp = (user: User) => user.page.goto('/')

test('a message is sent, then delivered, then seen', async ({ browser }) => {
  const [alice, bob] = await Promise.all([newUser(browser, 'Alice'), newUser(browser, 'Bob')])
  await startDirectChat(alice, bob)
  await closeApp(bob)
  await send(alice, 'Hello')
  await expect(tick(alice, 'Sent')).toBeVisible()

  await openApp(bob)
  await expect(tick(alice, 'Delivered')).toBeVisible()
  await openChat(bob, 'Alice')
  await expect(tick(alice, 'Seen')).toBeVisible()

  // Bob's own view has no ticks on what Alice wrote.
  await expect(messages(bob).getByText('Hello')).toBeVisible()
  await expect(tick(bob, 'Seen')).toHaveCount(0)

  await alice.page.reload()
  await expect(tick(alice, 'Seen')).toBeVisible()
})

test('in a group, ticks wait for everyone', async ({ browser }) => {
  const [alice, bob, carol] = await Promise.all([
    newUser(browser, 'Alice'),
    newUser(browser, 'Bob'),
    newUser(browser, 'Carol'),
  ])
  await createGroup(alice, 'Launch team', [bob, carol])
  await openChat(bob, 'Launch team')
  await closeApp(carol)
  await send(alice, 'Hello all')
  await expect(messages(bob).getByText('Hello all')).toBeVisible()
  await expect(tick(alice, 'Sent')).toBeVisible()

  await openApp(carol)
  await expect(tick(alice, 'Delivered')).toBeVisible()
  await openChat(carol, 'Launch team')
  await expect(tick(alice, 'Seen')).toBeVisible()
})
