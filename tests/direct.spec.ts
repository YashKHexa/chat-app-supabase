import { expect, test } from '@playwright/test'
import { chats, messages, newUser, openChat, send, startDirectChat } from './helpers.ts'

test('two people chat live', async ({ browser }) => {
  const [alice, bob] = await Promise.all([newUser(browser, 'Alice'), newUser(browser, 'Bob')])
  await startDirectChat(alice, bob)
  await expect(alice.page.getByRole('region', { name: 'Bob' }).getByText('Online').last()).toBeVisible()

  await send(alice, 'Hello Bob')
  await expect(messages(alice).getByText('Hello Bob')).toBeVisible()
  await expect(alice.page.getByText('Sending…')).toHaveCount(0)

  // The chat appears for Bob without a reload, with an unread count.
  await expect(chats(bob).getByText('1 unread')).toBeVisible()
  await expect(bob.page).toHaveTitle('(1) Konvo')
  await openChat(bob, 'Alice')
  await expect(messages(bob).getByText('Hello Bob')).toBeVisible()
  await expect(chats(bob).getByText('1 unread')).toHaveCount(0)

  await bob.page.getByRole('textbox', { name: 'Message', exact: true }).pressSequentially('Hi')
  await expect(alice.page.getByText('Bob is typing…')).toBeVisible()
  await bob.page.keyboard.press('Enter')
  await expect(messages(alice).getByText('Hi', { exact: true })).toBeVisible()
  await expect(alice.page.getByText('Bob is typing…')).toHaveCount(0)

  await bob.page.context().close()
  await expect(alice.page.getByText(/^Last seen/)).toBeVisible()
})

test('messages can be edited, deleted and found', async ({ browser }) => {
  const [alice, bob] = await Promise.all([newUser(browser, 'Alice'), newUser(browser, 'Bob')])
  await startDirectChat(alice, bob)
  await send(alice, 'The meeting is on Monday')
  await openChat(bob, 'Alice')

  await messages(alice).getByText('The meeting').hover()
  await alice.page.getByRole('button', { name: 'Edit message' }).click()
  await alice.page.getByLabel('Edit message').fill('The meeting is on Tuesday')
  await alice.page.getByRole('button', { name: 'Save' }).click()
  await expect(messages(bob).getByText('The meeting is on Tuesday')).toBeVisible()
  await expect(messages(bob).getByText('Edited')).toBeVisible()

  await bob.page.getByLabel('Search messages').fill('meet tues')
  await bob.page.getByRole('list', { name: 'Search results' }).getByRole('link').click()
  await expect(messages(bob).getByText('The meeting is on Tuesday')).toBeInViewport()

  await messages(alice).getByText('The meeting').hover()
  await alice.page.getByRole('button', { name: 'Delete message' }).click()
  await alice.page.getByRole('button', { name: 'Delete', exact: true }).click()
  await expect(messages(bob).getByText('Message deleted')).toBeVisible()
  await expect(messages(bob).getByText('The meeting')).toHaveCount(0)
})
