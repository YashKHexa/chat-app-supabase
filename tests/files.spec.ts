import { readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'
import { messages, newUser, openChat, startDirectChat } from './helpers.ts'

test('files reach members only', async ({ browser }) => {
  const [alice, bob, carol] = await Promise.all([
    newUser(browser, 'Alice'),
    newUser(browser, 'Bob'),
    newUser(browser, 'Carol'),
  ])
  await startDirectChat(alice, bob)
  await alice.page.getByLabel('Choose files').setInputFiles([
    { name: 'photo é.png', mimeType: 'image/png', buffer: readFileSync('public/icon-192.png') },
    { name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hello') },
    { name: 'page.html', mimeType: 'text/html', buffer: Buffer.from('<b>no</b>') },
  ])
  await expect(
    alice.page.getByText('page.html is a type of file that cannot be sent.'),
  ).toBeVisible()
  await alice.page.getByRole('button', { name: 'Send', exact: true }).click()

  await openChat(bob, 'Alice')
  const picture = messages(bob).getByRole('img', { name: 'photo é.png' })
  await expect(picture).toBeVisible()
  await expect.poll(() => picture.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBe(192)
  await expect(messages(bob).getByText('notes.txt')).toBeVisible()
  // Everything sent together is in one bubble.
  await expect(messages(bob).locator('[data-slot=bubble]')).toHaveCount(1)

  // Carol knows the exact path, but storage refuses to hand out a link.
  const src = await picture.getAttribute('src')
  const path = decodeURIComponent(new URL(src!).pathname.split('/chat-attachments/')[1])
  const status = await carol.page.evaluate(async (path) => {
    const stored = Object.entries(localStorage).find(([key]) => key.endsWith('-auth-token'))
    const { access_token: token } = JSON.parse(stored![1])
    const url = `http://127.0.0.1:54321/storage/v1/object/authenticated/chat-attachments/${path}`
    return (await fetch(url, { headers: { Authorization: `Bearer ${token}` } })).status
  }, path)
  expect(status).toBe(400)
})
