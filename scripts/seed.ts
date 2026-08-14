import mongoose from 'mongoose';
import * as bcrypt from 'bcrypt';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/bookher-and-bed';

async function seed() {
  console.log(`Connecting to MongoDB at ${MONGODB_URI}...`);
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB.');

  const db = mongoose.connection.db;
  if (!db) {
    throw new Error('Database connection not established');
  }

  // Drop existing collections to reset data cleanly
  console.log('Clearing existing database collections...');
  const collections = await db.listCollections().toArray();
  const collectionNames = collections.map((c) => c.name);

  for (const name of ['users', 'hotels', 'room', 'promotions', 'reservation']) {
    if (collectionNames.includes(name)) {
      await db.collection(name).drop();
    }
  }

  console.log('Seeding Users...');
  const hashedPassword = await bcrypt.hash('Password123!', 10);

  const adminUserResult = await db.collection('users').insertOne({
    username: 'admin',
    email: 'admin@example.com',
    passwordHash: hashedPassword,
    role: 'ADMIN',
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  const standardUserResult = await db.collection('users').insertOne({
    username: 'john_doe',
    email: 'user@example.com',
    passwordHash: hashedPassword,
    role: 'USER',
    createdAt: new Date(),
    updatedAt: new Date(),
  });

  console.log('Seeding Promotions...');
  const now = new Date();
  const pastDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  const futureDate = new Date(now.getTime() + 180 * 24 * 60 * 60 * 1000);

  const promo1 = await db.collection('promotions').insertOne({
    name: 'Summer Family Special',
    description: '15% off for family packages during summer',
    type: 'LARGE_FAMILY',
    discountValue: 15,
    isActive: true,
    startDate: pastDate,
    endDate: futureDate,
    createdAt: now,
    updatedAt: now,
  });

  const promo2 = await db.collection('promotions').insertOne({
    name: 'Senior Citizen Discount',
    description: '10% discount for seniors',
    type: 'MINIMUM_AGE',
    discountValue: 10,
    isActive: true,
    startDate: pastDate,
    endDate: futureDate,
    createdAt: now,
    updatedAt: now,
  });

  const promo3 = await db.collection('promotions').insertOne({
    name: 'Expired Flash Sale',
    description: '30% off limited deal',
    type: 'LARGE_FAMILY',
    discountValue: 30,
    isActive: false,
    startDate: pastDate,
    endDate: pastDate,
    createdAt: now,
    updatedAt: now,
  });

  console.log('Seeding Hotels...');
  const hotel1 = await db.collection('hotels').insertOne({
    name: 'Grand Plaza Hotel',
    description: 'Luxury hotel located in downtown São Paulo with world-class amenities and fine dining.',
    zipCode: '01000-000',
    city: 'São Paulo',
    state: 'SP',
    country: 'Brazil',
    location: {
      type: 'Point',
      coordinates: [-46.6333, -23.5505],
    },
    amenities: [
      'Wi-Fi Gratuito',
      'Piscina Aquecida',
      'Restaurante Internacional',
      'Academia 24h',
      'Estacionamento com Manobrista'
    ],
    images: [
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&q=80&w=1200'
    ],
    promotions: [promo1.insertedId, promo2.insertedId],
    createdAt: now,
    updatedAt: now,
  });

  const hotel2 = await db.collection('hotels').insertOne({
    name: 'Copacabana Beach Resort',
    description: 'Oceanfront luxury resort in Rio de Janeiro with panoramic sea views and private beach access.',
    zipCode: '22070-001',
    city: 'Rio de Janeiro',
    state: 'RJ',
    country: 'Brazil',
    location: {
      type: 'Point',
      coordinates: [-43.1823, -22.9711],
    },
    amenities: [
      'Wi-Fi Gratuito',
      'Beira-Mar',
      'Bar na Praia',
      'Piscina ao ar livre',
      'Spa & Bem-estar'
    ],
    images: [
      'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=1200'
    ],
    promotions: [promo1.insertedId],
    createdAt: now,
    updatedAt: now,
  });

  const hotel3 = await db.collection('hotels').insertOne({
    name: 'Buenos Aires Boutique',
    description: 'Cozy boutique hotel in Palermo, Buenos Aires, featuring elegant tango architecture and wine cellar.',
    zipCode: 'C1425',
    city: 'Buenos Aires',
    state: 'CABA',
    country: 'Argentina',
    location: {
      type: 'Point',
      coordinates: [-58.4173, -34.5889],
    },
    amenities: [
      'Wi-Fi Gratuito',
      'Adega de Vinhos',
      'Café Gourmet',
      'Serviço de Quarto 24h',
      'Transfer Aeroporto'
    ],
    images: [
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=1200'
    ],
    promotions: [],
    createdAt: now,
    updatedAt: now,
  });

  console.log('Seeding Rooms...');
  const room1 = await db.collection('room').insertOne({
    hotelId: hotel1.insertedId.toString(),
    name: 'Deluxe Executive Suite',
    description: 'Spacious suite with city view and king bed',
    type: 'SIMPLE_1_BED',
    adultCapacity: 2,
    childcapacity: 1,
    pricePerNight: 250,
    amenities: [
      'Ar condicionado',
      'Frigobar completo',
      'Canais a cabo HD',
      'Varanda panorâmica',
      'Cofre eletrônico'
    ],
    images: [
      'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&q=80&w=600',
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&q=80&w=600'
    ],
    createdAt: now,
    updatedAt: now,
  });

  const room2 = await db.collection('room').insertOne({
    hotelId: hotel1.insertedId.toString(),
    name: 'Family Master Suite',
    description: 'Large family suite with two bedrooms and living room',
    type: 'SIMPLE_1_BED',
    adultCapacity: 4,
    childcapacity: 3,
    pricePerNight: 400,
    amenities: [
      'Ar condicionado',
      'Cozinha compacta',
      'Smart TV 55"',
      'Banheira de hidromassagem',
      'Wi-Fi Ultra-rápido'
    ],
    images: [
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&q=80&w=600'
    ],
    createdAt: now,
    updatedAt: now,
  });

  const room3 = await db.collection('room').insertOne({
    hotelId: hotel2.insertedId.toString(),
    name: 'Ocean View Suite',
    description: 'Balcony with direct ocean view',
    type: 'SIMPLE_1_BED',
    adultCapacity: 2,
    childcapacity: 2,
    pricePerNight: 300,
    amenities: [
      'Ar condicionado',
      'Vista frontal para o mar',
      'Frigobar premium',
      'Varanda privativa',
      'Cafeteira Nespresso'
    ],
    images: [
      'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&q=80&w=600'
    ],
    createdAt: now,
    updatedAt: now,
  });

  const room4 = await db.collection('room').insertOne({
    hotelId: hotel3.insertedId.toString(),
    name: 'Tango Classic Room',
    description: 'Comfortable double room with classic decor',
    type: 'SIMPLE_1_BED',
    adultCapacity: 2,
    childcapacity: 0,
    pricePerNight: 120,
    amenities: [
      'Ar condicionado',
      'Wi-Fi Gratuito',
      'Cama Queen Size',
      'Secador de cabelo'
    ],
    images: [
      'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&q=80&w=600'
    ],
    createdAt: now,
    updatedAt: now,
  });

  console.log('Seeding Reservations...');
  await db.collection('reservation').insertOne({
    userId: standardUserResult.insertedId.toString(),
    hotelId: hotel1.insertedId.toString(),
    roomIds: [room1.insertedId.toString()],
    startDate: '2026-12-10',
    endDate: '2026-12-15',
    status: 'FREE',
    baseCost: 1250,
    discountAmount: 187.5,
    totalCost: 1062.5,
    adultCount: '2',
    childCount: '1',
    appliedPromotion: {
      promotionId: promo1.insertedId.toString(),
      name: 'Summer Family Special',
      type: 'LARGE_FAMILY',
      discountValue: 15,
    },
    createdAt: now,
    updatedAt: now,
  });

  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Database seeding failed:', err);
  process.exit(1);
});
