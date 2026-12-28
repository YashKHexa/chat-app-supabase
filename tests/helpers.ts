import { expect, type Browser, type Page } from '@playwright/test'

export interface User {
  page: Page
  name: string
  username: string
}

/** Signs up a new person in their own browser session and finishes onboarding. */
export async function newUser(browser: Browser, name: string): Promise<User> {
  const context = await browser.newContext()
  const page = await context.newPage()
  const username = `${name.toLowerCase()}_${crypto.randomUUID().slice(0, 8)}`

  await page.goto('/signup')
  await page.getByLabel('Your name').fill(name)
  await page.getByLabel('Email').fill(`${username}@test.local`)
  await page.getByLabel('Password', { exact: true }).fill('correct horse battery')
  await page.getByRole('button', { name: 'Create account' }).click()

  await expect(page.getByRole('heading', { name: 'Set up your profile' })).toBeVisible()
  await page.getByLabel('Username').fill(username)
  await page.getByRole('button', { name: 'Start chatting' }).click()
  await expect(page.getByText('No chats yet')).toBeVisible()
  return { page, name, username }
}

export async function startDirectChat(from: User, to: User) {
  await from.page.getByRole('button', { name: 'New chat' }).click()
  await from.page.getByRole('textbox', { name: 'Name or username' }).fill(to.username)
  await from.page.getByRole('button', { name: `@${to.username}` }).click()
  await expect(from.page.getByRole('heading', { name: to.name })).toBeVisible()
}

export async function createGroup(owner: User, title: string, members: User[]) {
  const { page } = owner
  await page.getByRole('button', { name: 'New chat' }).click()
  await page.getByRole('tab', { name: 'Group' }).click()
  await page.getByLabel('Group name').fill(title)
  for (const member of members) {
    await page.getByRole('textbox', { name: 'Name or username' }).fill(member.username)
    await page.getByRole('button', { name: `@${member.username}` }).click()
  }
  await page.getByRole('button', { name: 'Create group' }).click()
  await expect(page.getByRole('heading', { name: title })).toBeVisible()
}

export async function send(user: User, text: string) {
  await user.page.getByRole('textbox', { name: 'Message', exact: true }).fill(text)
  await user.page.getByRole('button', { name: 'Send', exact: true }).click()
}

/** Adds many messages to the open chat at once, without typing them. */
export async function addMessages(user: User, count: number) {
  const status = await user.page.evaluate(async (count) => {
    const stored = Object.entries(localStorage).find(([key]) => key.endsWith('-auth-token'))
    const { access_token: token } = JSON.parse(stored![1])
    const conversation_id = location.pathname.split('/').pop()
    const rows = Array.from({ length: count }, (_, i) => ({
      id: crypto.randomUUID(),
      conversation_id,
      body: `Filler ${i}`,
    }))
    const response = await fetch('http://127.0.0.1:54321/rest/v1/messages', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        apikey: 'sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(rows),
    })
    return response.status
  }, count)
  expect(status).toBe(201)
}

export const messages = (user: User) => user.page.getByRole('log', { name: 'Messages' })
export const chats = (user: User) => user.page.getByRole('navigation', { name: 'Chats' })

export async function openChat(user: User, title: string) {
  await chats(user).getByRole('link', { name: title }).click()
  await expect(user.page.getByRole('heading', { name: title })).toBeVisible()
}
