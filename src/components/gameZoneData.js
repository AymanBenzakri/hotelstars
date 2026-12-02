export const INITIAL_GAME_RESOURCES = [
  {
    id: 'ps4',
    name: 'PlayStation 4',
    category: 'Console',
    price: 60,
    maxPlayers: 4,
    image: 'photo-1606144042614-b2417e99c4e3',
    description: 'Un espace console convivial, équipé pour jouer en Full HD et partager une partie entre amis.',
    equipment: ['PlayStation 4', 'Manettes DualShock 4', 'Écran Full HD', 'Fauteuils confortables'],
    games: ['EA SPORTS FC', 'GTA V', 'Mortal Kombat', 'Call of Duty'],
    available: true,
  },
  {
    id: 'ps5',
    name: 'PlayStation 5',
    category: 'Console',
    price: 90,
    maxPlayers: 4,
    image: 'photo-1592840496694-26d035b52b48',
    description: 'La nouvelle génération en 4K avec DualSense et des sensations immersives pour les jeux solo ou multijoueurs.',
    equipment: ['PlayStation 5', 'Manettes DualSense', 'Écran 4K', 'Audio immersif'],
    games: ['EA SPORTS FC', 'GTA V', 'Spider-Man', 'Gran Turismo'],
    available: true,
  },
  {
    id: 'pc',
    name: 'PC Gaming',
    category: 'PC & e-sport',
    price: 80,
    maxPlayers: 1,
    image: 'photo-1593305841991-05c297ba4575',
    description: 'Une station haute performance avec périphériques précis et écrans rapides pour jouer en compétition.',
    equipment: ['PC haute performance', 'Écran 240 Hz', 'Clavier mécanique RGB', 'Souris pro et tapis XXL'],
    games: ['Valorant', 'Fortnite', 'Counter-Strike 2', 'Minecraft'],
    available: true,
  },
  {
    id: 'racing',
    name: 'Simulateur de conduite',
    category: 'Simulation',
    price: 120,
    maxPlayers: 1,
    image: 'photo-1449965408869-eaa3f722e40d',
    description: 'Prenez place dans un cockpit racing et vivez chaque virage avec un volant à retour de force.',
    equipment: ['Cockpit et siège baquet', 'Volant à retour de force', 'Pédales professionnelles', 'Triple écran panoramique'],
    games: ['Gran Turismo', 'Assetto Corsa', 'F1'],
    available: true,
  },
  {
    id: 'vr',
    name: 'Virtual Reality',
    category: 'Immersion',
    price: 100,
    maxPlayers: 1,
    image: 'photo-1622979135225-d2ba269cf1ac',
    description: 'Explorez des mondes en trois dimensions dans un espace dédié, confortable et sécurisé.',
    equipment: ['Casque VR dernière génération', 'Contrôleurs de mouvement', 'Espace de jeu sécurisé', 'Hygiène entre chaque session'],
    games: ['Aventure', 'Sport', 'Simulation', 'Expériences immersives'],
    available: true,
  },
  {
    id: 'screens',
    name: 'Écrans Gaming',
    category: 'Équipement',
    price: 30,
    maxPlayers: 2,
    image: 'photo-1593642632823-8f785ba67e45',
    description: 'Choisissez votre format et votre définition pour profiter d’une image fluide et détaillée.',
    equipment: ['Full HD, QHD et 4K', 'Fréquences 144, 165 et 240 Hz', 'Écrans incurvés', 'Formats UltraWide'],
    games: ['Réglage selon votre jeu', 'Technologie RGB'],
    available: true,
  },
  {
    id: 'controllers',
    name: 'Manettes Gaming',
    category: 'Équipement',
    price: 20,
    maxPlayers: 2,
    image: 'photo-1580327344181-c1163234e5a0',
    description: 'Un choix de contrôleurs fiables, sans fil ou professionnels, à associer à votre station.',
    equipment: ['DualSense PS5', 'DualShock PS4', 'Manettes Xbox', 'Modèles sans fil et pro'],
    games: ['Consoles', 'Jeux de combat', 'Jeux multijoueurs'],
    available: true,
  },
  {
    id: 'headsets',
    name: 'Casques Audio',
    category: 'Équipement',
    price: 25,
    maxPlayers: 1,
    image: 'photo-1599669454699-248893623440',
    description: 'Un son surround précis, un microphone intégré et une réduction du bruit pour rester dans le jeu.',
    equipment: ['Audio surround', 'Microphone intégré', 'Réduction du bruit', 'Options sans fil'],
    games: ['Communication en équipe', 'Audio immersif'],
    available: true,
  },
  {
    id: 'chairs',
    name: 'Fauteuils Gaming',
    category: 'Confort',
    price: 20,
    maxPlayers: 1,
    image: 'photo-1612287230202-1ff1d85d1bdf',
    description: 'Installez-vous confortablement dans un siège ergonomique pensé pour les longues sessions.',
    equipment: ['Assise ergonomique', 'Réglage en hauteur', 'Modèles racing', 'Finitions RGB'],
    games: ['Confort premium', 'Réglages personnalisés'],
    available: true,
  },
  {
    id: 'arcade',
    name: 'Bornes Arcade',
    category: 'Rétro & arcade',
    price: 50,
    maxPlayers: 2,
    image: 'photo-1550745165-9bc0b252726f',
    description: 'Retrouvez l’énergie des salles d’arcade avec des classiques et des duels entre amis.',
    equipment: ['Bornes professionnelles', 'Écrans rétro', 'Joysticks précis', 'Boutons lumineux'],
    games: ['Classiques arcade', 'Jeux de combat', 'Compétitions entre amis'],
    available: true,
  },
]

const timeInMinutes = (time) => {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

export function isGameSlotAvailable(resourceId, date, startTime, duration, bookings, ignoreBookingId) {
  const start = timeInMinutes(startTime)
  const end = start + Number(duration) * 60

  return !bookings.some((booking) => {
    if (booking.id === ignoreBookingId || booking.resourceId !== resourceId || booking.date !== date || booking.status === 'Annulée') {
      return false
    }

    const bookingStart = timeInMinutes(booking.startTime)
    const bookingEnd = bookingStart + Number(booking.duration) * 60
    return start < bookingEnd && end > bookingStart
  })
}
