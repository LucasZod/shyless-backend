import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log('🌱 Seeding plans...');

    const plans = [
        {
            id: getCuid(),
            name: 'Plano Grátis',
            price: 0,
            limits: {
                daily_messages: 10,
                ai_speed: 'normal',
                realtime: false,
            },
        },
        {
            id: getCuid(),
            name: 'Plano Pro',
            price: 2990,
            limits: {
                daily_messages: 300,
                ai_speed: 'fast',
                realtime: true,
            },
        },
    ];

    for (const plan of plans) {
        await prisma.plan.upsert({
            where: { id: plan.id },
            update: plan,
            create: plan,
        });
    }

    console.log('✅ Plans seeded successfully!');
}

function getCuid(): string {
    return 'c' + Math.random().toString(36).substring(2, 24);
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
