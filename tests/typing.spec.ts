import { expect, test } from '@playwright/test'
import { chats, createGroup, newUser, openChat, send, startDirectChat } from './helpers.ts'

test('the chat list shows who is typing in chats that are not open', async ({ browser }) => {
  const [alice, bob] = await Promise.all([newUser(browser, 'Alice'), newUser(browser, 'Bob')])
  await createGroup(alice, 'Launch team', [bob])
  const message = alice.page.getByRole('textbox', { name: 'Message', exact: true })
  const group = chats(bob).getByRole('link', { name: 'Launch team' })

  await message.pressSequentially('Hel')
  await expect(group.getByText('Alice is typing…')).toBeVisible()
  await message.fill('')
  await expect(group.getByText('No messages yet')).toBeVisible()

  await startDirectChat(alice, bob)
  await send(alice, 'Hello')
  const direct = chats(bob).getByRole('link', { name: 'Alice' })
  await expect(direct.getByText('Hello')).toBeVisible()
  await message.pressSequentially('How are')
  await expect(direct.getByText('Typing…')).toBeVisible()
  await expect(group.getByText('No messages yet')).toBeVisible()

  // An open chat shows it below the messages instead.
  await openChat(bob, 'Alice')
  await message.pressSequentially(' you?', { delay: 500 })
  await expect(bob.page.getByText('Alice is typing…')).toBeAttached()
  await expect(direct.getByText('Typing…')).toHaveCount(0)
  await message.press('Enter')
  await expect(direct.getByText('How are you?')).toBeVisible()
  await expect(bob.page.getByText('Alice is typing…')).toHaveCount(0)
})
