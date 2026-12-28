import { hashPassword } from '../lib/admin-crypto'

const password = process.argv[2]
if (!password) {
  console.error('Usage: npx tsx scripts/admin-hash.ts "your-strong-password"')
  process.exit(1)
}

console.log('\nSet this as ADMIN_PASSWORD_HASH in Vercel (Project → Settings → Environment Variables):\n')
console.log(hashPassword(password))
console.log('\nKeep it secret — anyone with this hash, your email and phone can sign in.\n')
