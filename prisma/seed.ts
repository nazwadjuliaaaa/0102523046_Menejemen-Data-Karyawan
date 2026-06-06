import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  // Clear existing data to prevent duplicates
  console.log('Clearing database...')
  await prisma.employee.deleteMany()
  await prisma.skill.deleteMany()
  await prisma.position.deleteMany()
  await prisma.department.deleteMany()

  console.log('Seeding new data...')
  const tech = await prisma.department.create({
    data: {
      name: 'Technology'
    }
  })

  const hr = await prisma.department.create({
    data: {
      name: 'Human Resource'
    }
  })

  await prisma.position.createMany({
    data: [
      {
        name: 'Frontend Developer',
        departmentId: tech.id
      },
      {
        name: 'Backend Developer',
        departmentId: tech.id
      },
      {
        name: 'HR Generalist',
        departmentId: hr.id
      },
      {
        name: 'Recruitment Staff',
        departmentId: hr.id
      }
    ]
  })

  await prisma.skill.createMany({
    data: [
      { name: 'React.js' },
      { name: 'Node.js' },
      { name: 'MySQL' },
      { name: 'UI/UX Design' }
    ]
  })

  console.log('Seed berhasil')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })