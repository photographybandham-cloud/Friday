import 'dotenv/config'
import { randomInt, createHash } from 'node:crypto'
import { createInterface } from 'node:readline/promises'
import { stdin as input, stdout as output } from 'node:process'
import { PrismaClient } from '@prisma/client'
import { PrismaPg } from '@prisma/adapter-pg'

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not configured. Set it in the private root .env file first.')
  process.exit(1)
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
})
const prompt = createInterface({ input, output })

try {
  const email = (await prompt.question('Existing FRIDAY owner account email: ')).trim().toLowerCase()
  if (!email || !email.includes('@')) throw new Error('Enter a valid email address.')

  const owner = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true, nickname: true },
  })
  if (!owner) throw new Error('No existing FRIDAY account matches that email. No account was created.')

  const code = String(randomInt(0, 1_000_000)).padStart(6, '0')
  const tokenHash = createHash('sha256').update(code).digest('hex')
  const expiresAt = new Date(Date.now() + 5 * 60 * 1000)

  await prisma.localPairingCode.deleteMany({
    where: { userId: owner.id, OR: [{ expiresAt: { lte: new Date() } }, { usedAt: { not: null } }] },
  })
  await prisma.localPairingCode.create({
    data: { userId: owner.id, tokenHash, expiresAt },
  })

  console.log('\nLOCAL FRIDAY PAIRING CODE (valid for 5 minutes; single use):')
  console.log(code)
  console.log('\nReturn to FRIDAY on this laptop and enter this code in the local pairing box.')
  console.log('Do not share this code or paste it into chat.')
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Unable to create a local pairing code.')
  process.exitCode = 1
} finally {
  prompt.close()
  await prisma.$disconnect()
}
