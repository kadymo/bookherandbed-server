import mongoose from 'mongoose';
import * as bcrypt from 'bcrypt';

const MONGODB_URI =
  process.env.MONGODB_URI || 'mongodb://localhost:27017/bookher-and-bed';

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

  for (const name of [
    'users',
    'hotels',
    'room',
    'promotions',
    'reservation',
    'holidays',
  ]) {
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
  const pastDate = new Date('2026-01-01T00:00:00.000Z');
  const futureDate = new Date('2027-12-31T23:59:59.000Z');

  const promo1 = await db.collection('promotions').insertOne({
    name: 'Desconto Crianças Pequenas',
    description:
      '15% de desconto para reservas com crianças menores de 5 anos.',
    type: 'CHILDREN_UNDER_5',
    discountValue: 15,
    isActive: true,
    startDate: pastDate,
    endDate: futureDate,
    createdAt: now,
    updatedAt: now,
  });

  const promo2 = await db.collection('promotions').insertOne({
    name: 'Desconto Grupo Grande',
    description: '20% de desconto para grupos a partir de 8 adultos.',
    type: 'LARGE_GROUP',
    discountValue: 20,
    isActive: true,
    startDate: pastDate,
    endDate: futureDate,
    createdAt: now,
    updatedAt: now,
  });

  const promo3 = await db.collection('promotions').insertOne({
    name: 'Especial de Feriado',
    description: '10% de desconto aplicado durante feriados nacionais.',
    type: 'HOLIDAY',
    discountValue: 10,
    isActive: true,
    startDate: pastDate,
    endDate: futureDate,
    createdAt: now,
    updatedAt: now,
  });

  console.log('Seeding Holidays...');
  // Feriados no Brasil
  await db.collection('holidays').insertOne({
    name: 'Independência do Brasil',
    startDate: new Date('2026-09-07T00:00:00.000Z'),
    endDate: new Date('2026-09-07T23:59:59.000Z'),
    isGlobal: false,
    country: 'Brazil',
    createdAt: now,
    updatedAt: now,
  });
  await db.collection('holidays').insertOne({
    name: 'Nossa Senhora Aparecida',
    startDate: new Date('2026-10-12T00:00:00.000Z'),
    endDate: new Date('2026-10-12T23:59:59.000Z'),
    isGlobal: false,
    country: 'Brazil',
    createdAt: now,
    updatedAt: now,
  });
  await db.collection('holidays').insertOne({
    name: 'Proclamação da República',
    startDate: new Date('2026-11-15T00:00:00.000Z'),
    endDate: new Date('2026-11-15T23:59:59.000Z'),
    isGlobal: false,
    country: 'Brazil',
    createdAt: now,
    updatedAt: now,
  });

  // Feriados na Argentina
  await db.collection('holidays').insertOne({
    name: 'Día de la Revolución de Mayo',
    startDate: new Date('2026-05-25T00:00:00.000Z'),
    endDate: new Date('2026-05-25T23:59:59.000Z'),
    isGlobal: false,
    country: 'Argentina',
    createdAt: now,
    updatedAt: now,
  });
  await db.collection('holidays').insertOne({
    name: 'Día de la Independencia',
    startDate: new Date('2026-07-09T00:00:00.000Z'),
    endDate: new Date('2026-07-09T23:59:59.000Z'),
    isGlobal: false,
    country: 'Argentina',
    createdAt: now,
    updatedAt: now,
  });
  await db.collection('holidays').insertOne({
    name: 'Día del Respeto a la Diversidad Cultural',
    startDate: new Date('2026-10-12T00:00:00.000Z'),
    endDate: new Date('2026-10-12T23:59:59.000Z'),
    isGlobal: false,
    country: 'Argentina',
    createdAt: now,
    updatedAt: now,
  });

  // Feriados no Chile
  await db.collection('holidays').insertOne({
    name: 'Día de la Independencia de Chile',
    startDate: new Date('2026-09-18T00:00:00.000Z'),
    endDate: new Date('2026-09-18T23:59:59.000Z'),
    isGlobal: false,
    country: 'Chile',
    createdAt: now,
    updatedAt: now,
  });
  await db.collection('holidays').insertOne({
    name: 'Día de las Glorias del Ejército',
    startDate: new Date('2026-09-19T00:00:00.000Z'),
    endDate: new Date('2026-09-19T23:59:59.000Z'),
    isGlobal: false,
    country: 'Chile',
    createdAt: now,
    updatedAt: now,
  });

  // Feriado Global (Natal)
  await db.collection('holidays').insertOne({
    name: 'Natal',
    startDate: new Date('2026-12-24T00:00:00.000Z'),
    endDate: new Date('2026-12-25T23:59:59.000Z'),
    isGlobal: true,
    createdAt: now,
    updatedAt: now,
  });

  console.log('Seeding Hotels...');
  const allPromos = [
    promo1.insertedId,
    promo2.insertedId,
    promo3.insertedId,
  ];

  // Hotéis no Brasil
  const hotel1 = await db.collection('hotels').insertOne({
    name: 'Grand Plaza Hotel',
    description:
      'Hotel de luxo no centro de São Paulo com restaurante de alta gastronomia, piscina aquecida e spa de bem-estar.',
    zipCode: '01000-000',
    city: 'São Paulo',
    state: 'SP',
    country: 'Brazil',
    location: { type: 'Point', coordinates: [-46.6333, -23.5505] },
    amenities: [
      'Wi-Fi Gratuito',
      'Piscina Aquecida',
      'Restaurante Internacional',
      'Academia 24h',
      'Estacionamento com Manobrista',
    ],
    images: [
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&q=80&w=1200',
    ],
    promotions: allPromos,
    createdAt: now,
    updatedAt: now,
  });

  const hotel2 = await db.collection('hotels').insertOne({
    name: 'Copacabana Beach Resort',
    description:
      'Resort beira-mar de categoria 5 estrelas no Rio de Janeiro com vista panorâmica para o oceano e acesso privativo à praia.',
    zipCode: '22070-001',
    city: 'Rio de Janeiro',
    state: 'RJ',
    country: 'Brazil',
    location: { type: 'Point', coordinates: [-43.1823, -22.9711] },
    amenities: [
      'Wi-Fi Gratuito',
      'Beira-Mar',
      'Bar na Praia',
      'Piscina ao ar livre',
      'Spa & Bem-estar',
    ],
    images: [
      'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&q=80&w=1200',
    ],
    promotions: allPromos,
    createdAt: now,
    updatedAt: now,
  });

  // Hotéis na Argentina
  const hotel3 = await db.collection('hotels').insertOne({
    name: 'Buenos Aires Boutique',
    description: 'Boutique hotel charmoso no bairro de Palermo com arquitetura de época, adega privativa e shows de tango.',
    zipCode: 'C1425',
    city: 'Buenos Aires',
    state: 'CABA',
    country: 'Argentina',
    location: { type: 'Point', coordinates: [-58.4173, -34.5889] },
    amenities: [
      'Wi-Fi Gratuito',
      'Adega de Vinhos',
      'Café Gourmet',
      'Serviço de Quarto 24h',
      'Transfer Aeroporto',
    ],
    images: [
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&q=80&w=1200',
    ],
    promotions: allPromos,
    createdAt: now,
    updatedAt: now,
  });

  const hotel4 = await db.collection('hotels').insertOne({
    name: 'Mendoza Wine & Spa Resort',
    description:
      'Resort exclusivo aos pés da Cordilheira dos Andes com vinhedos próprios, degustações guiadas e tratamentos com vinoterapia.',
    zipCode: 'M5500',
    city: 'Mendoza',
    state: 'Mendoza',
    country: 'Argentina',
    location: { type: 'Point', coordinates: [-68.8458, -32.8895] },
    amenities: [
      'Wi-Fi Gratuito',
      'Vinhedo Privativo',
      'Piscina com Vista Andes',
      'Degustação de Vinhos',
      'Spa Termal',
    ],
    images: [
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=1200',
    ],
    promotions: allPromos,
    createdAt: now,
    updatedAt: now,
  });

  // Hotéis no Chile
  const hotel5 = await db.collection('hotels').insertOne({
    name: 'Santiago Grand Palace',
    description: 'Hotel imponente no centro financeiro de Santiago com vista para a Cordilheira dos Andes e heliporto privativo.',
    zipCode: '8320000',
    city: 'Santiago',
    state: 'RM',
    country: 'Chile',
    location: { type: 'Point', coordinates: [-70.6693, -33.4489] },
    amenities: [
      'Wi-Fi Gratuito',
      'Rooftop Bar',
      'Piscina Climatizada',
      'Centro de Convenções',
      'Restaurante de Frutos do Mar',
    ],
    images: [
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&q=80&w=1200',
    ],
    promotions: allPromos,
    createdAt: now,
    updatedAt: now,
  });

  const hotel6 = await db.collection('hotels').insertOne({
    name: 'Atacama Desert Lodge',
    description: 'Lodge de aventura sustentável no Deserto do Atacama, com observatório astronômico e expedições diárias.',
    zipCode: '1410000',
    city: 'San Pedro de Atacama',
    state: 'Antofagasta',
    country: 'Chile',
    location: { type: 'Point', coordinates: [-68.2005, -22.9087] },
    amenities: [
      'Wi-Fi Gratuito',
      'Observatório Astronômico',
      'Tours Guiados Inclusos',
      'Termas Naturais',
      'Restaurante Orgânico',
    ],
    images: [
      'https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=1200',
      'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&q=80&w=1200',
    ],
    promotions: allPromos,
    createdAt: now,
    updatedAt: now,
  });

  console.log('Seeding Rooms...');
  // Imagens de quartos reutilizáveis
  const roomImgs1 = [
    'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&q=80&w=600',
    'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&q=80&w=600',
    'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&q=80&w=600',
  ];
  const roomImgs2 = [
    'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&q=80&w=600',
    'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&q=80&w=600',
    'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&q=80&w=600',
  ];
  const roomImgs3 = [
    'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&q=80&w=600',
    'https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&q=80&w=600',
    'https://images.unsplash.com/photo-1618773928121-c32242e63f39?auto=format&fit=crop&q=80&w=600',
  ];

  // Helper para criar quartos
  const createRoom = async (
    hotelId: string,
    name: string,
    description: string,
    type: string,
    adultCapacity: number,
    childcapacity: number,
    pricePerNight: number,
    images: string[],
  ) => {
    return await db.collection('room').insertOne({
      hotelId,
      name,
      description,
      type,
      adultCapacity,
      childcapacity,
      pricePerNight,
      amenities: [
        'Ar-condicionado',
        'Wi-Fi de Alta Velocidade',
        'Frigobar completo',
        'Cofre eletrônico',
        'Smart TV HD',
      ],
      images,
      createdAt: now,
      updatedAt: now,
    });
  };

  // -------------------------------------------------------------
  // Hotel 1: Grand Plaza Hotel (Brasil)
  // -------------------------------------------------------------
  const room1_1 = await createRoom(
    hotel1.insertedId.toString(),
    'Suíte Executiva Solteiro',
    'Quarto aconchegante com 1 cama King e estação de trabalho.',
    'SIMPLE_1_BED',
    2,
    1,
    250,
    roomImgs1,
  );
  await createRoom(
    hotel1.insertedId.toString(),
    'Suíte Familiar Premium',
    'Suíte espaçosa com 2 quartos integrados.',
    'SIMPLE_2_BED',
    4,
    2,
    420,
    roomImgs2,
  );
  await createRoom(
    hotel1.insertedId.toString(),
    'Villa Grand Grupo Master (8+ Hóspedes)',
    'Acomodação de grande porte com 4 suítes privativas, sala de reuniões e terraço panorâmico.',
    'SUITE_1_BED_PLUS_ONE',
    10,
    4,
    890,
    roomImgs3,
  );

  // -------------------------------------------------------------
  // Hotel 2: Copacabana Beach Resort (Brasil)
  // -------------------------------------------------------------
  await createRoom(
    hotel2.insertedId.toString(),
    'Suíte Vista Mar Solteiro',
    'Varanda panorâmica de frente para a praia de Copacabana.',
    'SIMPLE_1_BED',
    2,
    1,
    350,
    roomImgs2,
  );
  await createRoom(
    hotel2.insertedId.toString(),
    'Penthouse Beira-Mar',
    'Cobertura de luxo com jacuzzi na varanda.',
    'SUITE_1_BED',
    6,
    2,
    650,
    roomImgs1,
  );
  await createRoom(
    hotel2.insertedId.toString(),
    'Resort Grand Villa (8+ Hóspedes)',
    'Villa presidencial ampla para grandes famílias ou grupos de amigos.',
    'SUITE_1_BED_PLUS_ONE',
    12,
    5,
    1250,
    roomImgs3,
  );

  // -------------------------------------------------------------
  // Hotel 3: Buenos Aires Boutique (Argentina)
  // -------------------------------------------------------------
  await createRoom(
    hotel3.insertedId.toString(),
    'Tango Classic Room',
    'Quarto duplo clássico com pisos de madeira nobre e sacada de época.',
    'SIMPLE_1_BED',
    2,
    1,
    190,
    roomImgs3,
  );
  await createRoom(
    hotel3.insertedId.toString(),
    'Palermo Deluxe Suite',
    'Suíte elegante com sala de estar e bar exclusivo.',
    'SIMPLE_2_BED',
    4,
    2,
    330,
    roomImgs1,
  );
  await createRoom(
    hotel3.insertedId.toString(),
    'Gran Casa del Tango (8+ Hóspedes)',
    'Apartamento nobre completo com 4 dormitórios e salão de festas privativo.',
    'SUITE_1_BED_PLUS_ONE',
    8,
    3,
    780,
    roomImgs2,
  );

  // -------------------------------------------------------------
  // Hotel 4: Mendoza Wine & Spa Resort (Argentina)
  // -------------------------------------------------------------
  await createRoom(
    hotel4.insertedId.toString(),
    'Wine Country Suite',
    'Vista deslumbrante para os vinhedos com lareira ecológica.',
    'SIMPLE_1_BED',
    2,
    1,
    290,
    roomImgs1,
  );
  await createRoom(
    hotel4.insertedId.toString(),
    'Cordillera Panorama Suite',
    'Quarto triplo moderno com vista para as montanhas dos Andes.',
    'SIMPLE_3_BED',
    5,
    2,
    460,
    roomImgs3,
  );
  await createRoom(
    hotel4.insertedId.toString(),
    'Mendoza Family Estate (8+ Hóspedes)',
    'Casa de vinhedo inteira à disposição do seu grupo com piscina privativa.',
    'SUITE_1_BED_PLUS_ONE',
    10,
    4,
    980,
    roomImgs2,
  );

  // -------------------------------------------------------------
  // Hotel 5: Santiago Grand Palace (Chile)
  // -------------------------------------------------------------
  await createRoom(
    hotel5.insertedId.toString(),
    'Andes View Superior',
    'Decoração contemporânea com vista panorâmica para a serra.',
    'SIMPLE_1_BED',
    2,
    1,
    230,
    roomImgs2,
  );
  await createRoom(
    hotel5.insertedId.toString(),
    'Executive Triple Suite',
    'Suíte aconchegante para até 4 adultos e crianças.',
    'SIMPLE_3_BED',
    4,
    2,
    380,
    roomImgs1,
  );
  await createRoom(
    hotel5.insertedId.toString(),
    'Palace Grand Villa (8+ Hóspedes)',
    'Acomodação máster com 4 suítes luxuosas e serviço de mordomo.',
    'SUITE_1_BED_PLUS_ONE',
    8,
    4,
    920,
    roomImgs3,
  );

  // -------------------------------------------------------------
  // Hotel 6: Atacama Desert Lodge (Chile)
  // -------------------------------------------------------------
  await createRoom(
    hotel6.insertedId.toString(),
    'Stargazer Bungalow',
    'Bungalow com teto de vidro retrátil para observação das estrelas.',
    'SIMPLE_1_BED',
    2,
    1,
    310,
    roomImgs3,
  );
  await createRoom(
    hotel6.insertedId.toString(),
    'Oasis Premium Chalet',
    'Chalé de madeira rústica com varanda privativa.',
    'SIMPLE_2_BED',
    4,
    2,
    540,
    roomImgs2,
  );
  await createRoom(
    hotel6.insertedId.toString(),
    'Desert Expedition Lodge (8+ Hóspedes)',
    'Complexo de lodges integrados ideal para grupos de aventura e grandes famílias.',
    'SUITE_1_BED_PLUS_ONE',
    12,
    6,
    1150,
    roomImgs1,
  );

  console.log('Seeding Reservations...');
  await db.collection('reservation').insertOne({
    userId: standardUserResult.insertedId.toString(),
    hotelId: hotel1.insertedId.toString(),
    roomIds: [room1_1.insertedId.toString()],
    startDate: '2026-12-10',
    endDate: '2026-12-15',
    status: 'FREE',
    baseCost: 1250,
    discountAmount: 187.5,
    totalCost: 1062.5,
    adultCount: '2',
    childrenUnder5Count: 1,
    childCount: '1',
    appliedPromotion: {
      promotionId: promo1.insertedId.toString(),
      name: 'Desconto Crianças Pequenas',
      type: 'CHILDREN_UNDER_5',
      discountValue: 15,
    },
    createdAt: now,
    updatedAt: now,
  });

  console.log('Database seeding successfully completed!');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Database seeding failed:', err);
  process.exit(1);
});
