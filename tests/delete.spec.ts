import { expect, test } from '@playwright/test'
import {
  chats,
  createGroup,
  messages,
  newUser,
  openChat,
  send,
  startDirectChat,
  type User,
} from './helpers.ts'

async function deleteChat({ page }: User, button: string) {
  await page.getByRole('button', { name: 'Chat details' }).click()
  await page.getByRole('button', { name: button }).click()
  await page.getByRole('button', { name: 'Delete', exact: true }).click()
}

test('a deleted chat comes back empty with the next message', async ({ browser }) => {
  const [alice, bob] = await Promise.all([newUser(browser, 'Alice'), newUser(browser, 'Bob')])
  await startDirectChat(alice, bob)
  await send(alice, 'Old message')
  await openChat(bob, 'Alice')
  await expect(messages(bob).getByText('Old message')).toBeVisible()

  await deleteChat(alice, 'Delete chat')
  await expect(alice.page.getByText('No chats yet')).toBeVisible()
  await expect(alice.page).toHaveURL('/')
  await expect(alice.page.getByText('You are no longer in that group.')).toHaveCount(0)
  await expect(messages(bob).getByText('Old message')).toBeVisible()

  await send(bob, 'New message')
  await expect(chats(alice).getByText('1 unread')).toBeVisible()
  await openChat(alice, 'Bob')
  await expect(messages(alice).getByText('New message')).toBeVisible()
  await expect(messages(alice).getByText('Old message')).toHaveCount(0)
})

test('a deleted chat can be started again', async ({ browser }) => {
  const [alice, bob] = await Promise.all([newUser(browser, 'Alice'), newUser(browser, 'Bob')])
  await startDirectChat(alice, bob)
  await send(alice, 'Old message')
  await expect(chats(bob).getByText('Old message')).toBeVisible()
  await deleteChat(alice, 'Delete chat')
  await expect(alice.page.getByText('No chats yet')).toBeVisible()

  await startDirectChat(alice, bob)
  await send(alice, 'Hello again')
  await expect(messages(alice).getByText('Hello again')).toBeVisible()
  await expect(messages(alice).getByText('Old message')).toHaveCount(0)
})

test('only the owner can delete a group, for everyone', async ({ browser }) => {
  const [alice, bob] = await Promise.all([newUser(browser, 'Alice'), newUser(browser, 'Bob')])
  await createGroup(alice, 'Launch team', [bob])
  await openChat(bob, 'Launch team')

  await bob.page.getByRole('button', { name: 'Chat details' }).click()
  await expect(bob.page.getByRole('button', { name: 'Leave group' })).toBeVisible()
  await expect(bob.page.getByRole('button', { name: 'Delete group' })).toHaveCount(0)
  await bob.page.getByRole('button', { name: 'Close' }).click()

  await deleteChat(alice, 'Delete group')
  await expect(alice.page.getByText('No chats yet')).toBeVisible()
  await expect(bob.page.getByText('You are no longer in that group.')).toBeVisible()
  await expect(bob.page.getByText('No chats yet')).toBeVisible()
})
