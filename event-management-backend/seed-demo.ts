import { AppDataSource } from './src/database/data-source';
import { v4 as uuidv4 } from 'uuid';
import { Event, EventStatus } from './src/database/entities/event.entity';
import { User } from './src/database/entities/user.entity';

async function seed() {
    try {
        await AppDataSource.initialize();
        console.log('Data Source has been initialized!');

        const eventRepo = AppDataSource.getRepository(Event);
        const userRepo = AppDataSource.getRepository(User);

        const organizer = await userRepo.findOne({ where: {} });
        if (!organizer) {
            console.log('No users found. Please register a user first.');
            return;
        }

        const demoEvents = [
            {
                title: 'Tech Summit 2024 (Demo)',
                description: 'A deep dive into AI and Cloud. This is a demo event.',
                startDate: new Date(),
                endDate: new Date(Date.now() + 86400000),
                venueName: 'Tech Plaza',
                location: 'San Francisco, CA',
                isDemo: true,
                status: EventStatus.PUBLISHED,
                isFree: true,
                bannerUrl: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678'
            },
            {
                title: 'Summer Music Fest (Demo)',
                description: 'Outdoor music festival under the sun. This is a demo event.',
                startDate: new Date(),
                endDate: new Date(Date.now() + 172800000),
                venueName: 'Sunset Beach',
                location: 'Miami, FL',
                isDemo: true,
                status: EventStatus.PUBLISHED,
                isFree: false,
                bannerUrl: 'https://images.unsplash.com/photo-1470225620780-dba8ba36b745'
            }
        ];

        for (const data of demoEvents) {
            const exists = await eventRepo.findOne({ where: { title: data.title } });
            if (!exists) {
                const event = eventRepo.create({
                    id: uuidv4(),
                    ...data,
                    organizerId: organizer.id,
                    slug: data.title.toLowerCase().replace(/[^a-z0-9]+/g, '-') + '-' + Date.now().toString(36)
                });
                await eventRepo.save(event);
                console.log(`Seeded: ${data.title}`);
            } else {
                console.log(`Already exists: ${data.title}`);
            }
        }
    } catch (err) {
        console.error('Error seeding data:', err);
    } finally {
        if (AppDataSource.isInitialized) {
            await AppDataSource.destroy();
        }
    }
}

seed();
