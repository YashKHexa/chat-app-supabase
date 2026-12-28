// Gives someone a temporary password. For admins only: it needs a secret key.
//
//   node --env-file=.env.admin scripts/reset-password.mjs person@example.com
//
// .env.admin holds SUPABASE_URL and SUPABASE_SECRET_KEY. Never commit or share it.
import { randomBytes } from 'node:crypto'
import { createClient } from '@supabase/supabase-js'

const { SUPABASE_URL: url, SUPABASE_SECRET_KEY: key } = process.env
const email = process.argv[2]?.trim().toLowerCase()
if (!url || !key || !email) {
  console.error('Usage: node --env-file=.env.admin scripts/reset-password.mjs person@example.com')
  process.exit(1)
}

const { auth } = createClient(url, key, { auth: { persistSession: false } })

async function findUser() {
  const perPage = 1000
  for (let page = 1; ; page++) {
    const { data, error } = await auth.admin.listUsers({ page, perPage })
    if (error) throw error
    const user = data.users.find((candidate) => candidate.email === email)
    if (user || data.users.length < perPage) return user
  }
}

const user = await findUser()
if (!user) {
  console.error(`No account uses ${email}.`)
  process.exit(1)
}

const password = randomBytes(9).toString('base64url')
const { error } = await auth.admin.updateUserById(user.id, { password })
if (error) throw error
console.log(`Temporary password for ${email}: ${password}`)
console.log('Check who is asking before you share it, and ask them to change it in Settings.')
