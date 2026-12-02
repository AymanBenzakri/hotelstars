import { useEffect, useState } from 'react'
import './GameZone.css'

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
    image: 'photo-1593508512255-86ab42a8e8b7',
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

const GAME_START_TIMES = Array.from({ length: 25 }, (_, index) => {
  const minutes = 10 * 60 + index * 30
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`
}).filter((time) => {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes + 60 <= 23 * 60
})

const localToday = () => {
  const now = new Date()
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

const initialSchedule = () => {
  const now = new Date()
  const roundedMinutes = Math.ceil((now.getHours() * 60 + now.getMinutes()) / 30) * 30
  const openMinutes = 10 * 60
  const latestStart = 22 * 60
  if (roundedMinutes > latestStart) {
    const tomorrow = new Date(now)
    tomorrow.setDate(tomorrow.getDate() + 1)
    return {
      date: new Date(tomorrow.getTime() - tomorrow.getTimezoneOffset() * 60000).toISOString().slice(0, 10),
      startTime: '10:00',
    }
  }
  const start = Math.max(openMinutes, roundedMinutes)
  return {
    date: localToday(),
    startTime: `${String(Math.floor(start / 60)).padStart(2, '0')}:${String(start % 60).padStart(2, '0')}`,
  }
}

const timeInMinutes = (time) => {
  const [hours, minutes] = time.split(':').map(Number)
  return hours * 60 + minutes
}

const gameMoney = (amount) => `${Number(amount || 0).toLocaleString('fr-FR')} MAD`
const imageUrl = (id, width = 900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`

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

function EquipmentCard({ resource, onBook, onDiscover, expanded }) {
  return (
    <article className="game-space-card">
      <div className="game-card-image">
        <img src={imageUrl(resource.image)} alt={`${resource.name} dans le lounge gaming`} loading="lazy" />
        <span className="game-card-category">{resource.category}</span>
        <span className={`game-card-status${resource.available ? '' : ' is-unavailable'}`}>
          <i /> {resource.available ? 'Disponible' : 'Indisponible'}
        </span>
      </div>
      <div className="game-card-content">
        <div className="game-card-title-row">
          <h3>{resource.name}</h3>
          <span>{gameMoney(resource.price)}<small> / h</small></span>
        </div>
        <p>{resource.description}</p>
        <ul className="game-equipment-list">
          {resource.equipment.slice(0, expanded ? resource.equipment.length : 3).map((item) => <li key={item}>{item}</li>)}
        </ul>
        {expanded && <div className="game-card-games"><span>À découvrir</span>{resource.games.join(' · ')}</div>}
        <div className="game-card-actions">
          <button type="button" className="game-button game-button-outline" aria-expanded={expanded} onClick={() => onDiscover(resource.id)}>
            {expanded ? 'Réduire' : 'Discover'}
          </button>
          <button type="button" className="game-button game-button-neon" disabled={!resource.available} onClick={() => onBook(resource.id)}>
            Book now <span aria-hidden="true">↗</span>
          </button>
        </div>
      </div>
    </article>
  )
}

function GameBookingForm({ resources, bookings, onBooking, selectedResourceId, onSelectResource }) {
  const availableResources = resources.filter((resource) => resource.available)
  const [resourceId, setResourceId] = useState(selectedResourceId || availableResources[0]?.id || '')
  const [date, setDate] = useState(() => initialSchedule().date)
  const [startTime, setStartTime] = useState(() => initialSchedule().startTime)
  const [duration, setDuration] = useState(1)
  const [players, setPlayers] = useState(1)
  const [equipmentName, setEquipmentName] = useState(() => resources.find((item) => item.id === (selectedResourceId || availableResources[0]?.id))?.equipment[0] || '')
  const [confirmation, setConfirmation] = useState(null)
  const resource = resources.find((item) => item.id === resourceId)
  const equipment = resource?.equipment || []
  const now = new Date()
  const pastTimeToday = date === localToday()
    && timeInMinutes(startTime) <= now.getHours() * 60 + now.getMinutes()
  const slotAvailable = Boolean(
    resource
    && resource.available
    && !pastTimeToday
    && timeInMinutes(startTime) + Number(duration) * 60 <= 23 * 60
    && isGameSlotAvailable(resourceId, date, startTime, duration, bookings),
  )

  useEffect(() => {
    if (selectedResourceId && selectedResourceId !== resourceId && resources.some((item) => item.id === selectedResourceId && item.available)) {
      setResourceId(selectedResourceId)
      setEquipmentName(resources.find((item) => item.id === selectedResourceId)?.equipment[0] || '')
    }
  }, [selectedResourceId, resourceId, resources])

  useEffect(() => {
    setEquipmentName(resource?.equipment[0] || '')
  }, [resourceId, resource])

  useEffect(() => {
    if (resource && players > resource.maxPlayers) setPlayers(resource.maxPlayers)
  }, [resource, players])

  const selectResource = (event) => {
    setResourceId(event.target.value)
    onSelectResource(event.target.value)
    setConfirmation(null)
  }

  const submitBooking = (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    if (!resource || !slotAvailable) return

    const createdBooking = onBooking({
      resourceId,
      equipmentName,
      date,
      startTime,
      duration: Number(duration),
      players: Number(players),
      fullName: form.get('fullName').trim(),
      email: form.get('email').trim().toLowerCase(),
    })

    if (createdBooking) setConfirmation(createdBooking)
  }

  return (
    <section className="game-booking-panel" id="game-booking">
      <div className="game-booking-heading">
        <span className="game-eyebrow">YOUR NEXT LEVEL STARTS HERE</span>
        <h2>Réservez votre <em>session.</em></h2>
        <p>Choisissez votre station, votre créneau et préparez-vous à jouer.</p>
      </div>
      {confirmation && (
        <div className="game-booking-confirmation" role="status">
          <span className="game-confirmation-mark">✓</span>
          <div>
            <b>Session confirmée · {confirmation.reference}</b>
            <span>{confirmation.resourceName} · {confirmation.date} à {confirmation.startTime} · {confirmation.duration} h</span>
          </div>
          <strong>{gameMoney(confirmation.total)}</strong>
          <button type="button" aria-label="Fermer la confirmation" onClick={() => setConfirmation(null)}>×</button>
        </div>
      )}
      <form className="game-booking-form" onSubmit={submitBooking}>
        <label><span>Espace gaming</span><select value={resourceId} onChange={selectResource} required>
          {resources.map((item) => <option key={item.id} value={item.id} disabled={!item.available}>{item.name}{item.available ? '' : ' — indisponible'}</option>)}
        </select></label>
        <label><span>Équipement</span><select value={equipmentName} onChange={(event) => setEquipmentName(event.target.value)} required>
          {equipment.map((item) => <option key={item} value={item}>{item}</option>)}
        </select></label>
        <label><span>Date</span><input type="date" min={localToday()} value={date} onChange={(event) => { setDate(event.target.value); setConfirmation(null) }} required /></label>
        <label><span>Heure de début</span><select value={startTime} onChange={(event) => setStartTime(event.target.value)}>
          {GAME_START_TIMES.map((time) => <option key={time} value={time} disabled={timeInMinutes(time) + Number(duration) * 60 > 23 * 60}>{time}</option>)}
        </select></label>
        <label><span>Durée</span><select value={duration} onChange={(event) => setDuration(Number(event.target.value))}>
          {[1, 2, 3, 4].map((hours) => <option key={hours} value={hours}>{hours} h</option>)}
        </select></label>
        <label><span>Joueurs</span><select value={players} onChange={(event) => setPlayers(Number(event.target.value))}>
          {Array.from({ length: resource?.maxPlayers || 1 }, (_, index) => index + 1).map((count) => <option key={count} value={count}>{count} {count === 1 ? 'joueur' : 'joueurs'}</option>)}
        </select></label>
        <label><span>Nom complet</span><input name="fullName" autoComplete="name" required /></label>
        <label><span>E-mail</span><input name="email" type="email" autoComplete="email" required /></label>
        <div className="game-booking-total">
          <span>{resource ? `${gameMoney(resource.price)} × ${duration} h` : 'Sélectionnez un espace'}</span>
          <strong>{gameMoney((resource?.price || 0) * duration)}</strong>
        </div>
        <button className="game-button game-button-neon game-booking-submit" type="submit" disabled={!slotAvailable}>
          {slotAvailable ? 'Confirmer la réservation' : 'Créneau indisponible'} <span aria-hidden="true">↗</span>
        </button>
        <p className={`game-slot-message${slotAvailable ? '' : ' is-unavailable'}`} aria-live="polite">
          {slotAvailable ? 'Tarif de démonstration. La réservation est enregistrée sur cet appareil.' : 'Ce créneau est déjà réservé ou passé. Choisissez une autre heure.'}
        </p>
      </form>
    </section>
  )
}

export function GameZoneAdmin({ resources, bookings, onResourceUpdate, onBookingStatus }) {
  const confirmed = bookings.filter((booking) => booking.status !== 'Annulée')
  const revenue = confirmed.reduce((total, booking) => total + booking.total, 0)

  return (
    <div className="game-admin-content">
      <div className="stats-grid game-admin-stats">
        <article className="stat-card"><span className="stat-icon">◈</span><p>Sessions réservées</p><strong>{bookings.length}</strong><small>Toutes les sessions</small></article>
        <article className="stat-card"><span className="stat-icon">✦</span><p>Équipements actifs</p><strong>{resources.filter((item) => item.available).length}</strong><small>Sur {resources.length} équipements</small></article>
        <article className="stat-card"><span className="stat-icon">↗</span><p>Revenu estimé</p><strong>{gameMoney(revenue)}</strong><small>Réservations non annulées</small></article>
      </div>

      <section className="admin-panel game-admin-panel">
        <div className="admin-panel-head"><div><span className="admin-breadcrumb">INVENTAIRE GAMING</span><h2>Équipements et tarifs</h2></div></div>
        <div className="admin-table-wrap">
          <table className="admin-table game-admin-table">
            <thead><tr><th>Équipement</th><th>Catégorie</th><th>Tarif / h (MAD)</th><th>Disponibilité</th></tr></thead>
            <tbody>{resources.map((resource) => (
              <tr key={resource.id}>
                <td><b>{resource.name}</b></td><td>{resource.category}</td>
                <td><form className="game-rate-form" onSubmit={(event) => { event.preventDefault(); const form = new FormData(event.currentTarget); onResourceUpdate({ ...resource, price: Number(form.get('price')) }) }}>
                  <input aria-label={`Tarif de ${resource.name}`} name="price" type="number" min="0" step="1" defaultValue={resource.price} required />
                  <button type="submit">Enregistrer</button>
                </form></td>
                <td><button type="button" className="toggle-status" onClick={() => onResourceUpdate({ ...resource, available: !resource.available })}>{resource.available ? 'Disponible' : 'Indisponible'}</button></td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </section>

      <section className="admin-panel game-admin-panel">
        <div className="admin-panel-head"><div><span className="admin-breadcrumb">RÉSERVATIONS</span><h2>Sessions Gaming</h2></div><span className="admin-count">{bookings.length} session(s)</span></div>
        {bookings.length ? <div className="admin-table-wrap">
          <table className="admin-table game-admin-table">
            <thead><tr><th>Référence</th><th>Client</th><th>Espace</th><th>Créneau</th><th>Joueurs</th><th>Total</th><th>Statut</th></tr></thead>
            <tbody>{bookings.map((booking) => (
              <tr key={booking.id}>
                <td><b>{booking.reference}</b></td><td>{booking.fullName}<small>{booking.email}</small></td>
                <td>{booking.resourceName}</td><td>{booking.date}<small>{booking.startTime} · {booking.duration} h</small></td>
                <td>{booking.players}</td><td>{gameMoney(booking.total)}</td>
                <td><select className={`status-select ${booking.status === 'Confirmée' ? 'status-confirmed' : 'status-cancelled'}`} aria-label={`Statut de ${booking.reference}`} value={booking.status} onChange={(event) => onBookingStatus(booking.id, event.target.value)}>
                  <option>Confirmée</option><option>Annulée</option>
                </select></td>
              </tr>
            ))}</tbody>
          </table>
        </div> : <div className="admin-empty">Aucune session Gaming réservée pour le moment.</div>}
      </section>
    </div>
  )
}

function GameZone({ variant = 'full', resources, bookings, onBooking, onNavigate, selectedResourceId }) {
  const [expandedResource, setExpandedResource] = useState(null)
  const [selectedResource, setSelectedResource] = useState(selectedResourceId || null)
  const isPreview = variant === 'preview'
  const featuredResources = isPreview ? resources.filter((resource) => ['ps5', 'pc', 'racing', 'vr'].includes(resource.id)) : resources
  const equipmentHighlights = resources.filter((resource) => ['ps4', 'ps5', 'pc', 'racing', 'vr', 'screens', 'controllers', 'headsets', 'chairs', 'arcade'].includes(resource.id))

  useEffect(() => {
    if (selectedResourceId) setSelectedResource(selectedResourceId)
  }, [selectedResourceId])

  const bookResource = (resourceId) => {
    if (isPreview) {
      onNavigate('gamezone', resourceId)
      return
    }
    setSelectedResource(resourceId)
    const booking = document.getElementById('game-booking')
    if (booking) booking.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const discoverEquipment = (resourceId) => {
    if (isPreview) {
      onNavigate('gamezone', resourceId)
      return
    }
    setExpandedResource((current) => current === resourceId ? null : resourceId)
  }

  return (
    <div className={`game-zone ${isPreview ? 'game-zone-preview' : 'game-zone-page'}`}>
      <section className="game-hero">
        <div className="game-hero-image" />
        <div className="game-hero-grid" />
        <div className="game-particles" aria-hidden="true"><i /><i /><i /><i /><i /><i /></div>
        <div className="game-hero-copy">
          <span className="game-eyebrow"><i /> HOTEL STAR PRESENTS</span>
          <h1>GAME <em>ZONE</em></h1>
          <p className="game-hero-slogan">LEVEL UP YOUR EXPERIENCE.</p>
          <p className="game-hero-description">Découvrez un univers Gaming exceptionnel équipé des dernières technologies pour vivre des sensations uniques.</p>
          <div className="game-hero-actions">
            <button type="button" className="game-button game-button-neon" onClick={() => {
              if (isPreview) onNavigate('gamezone')
              else document.getElementById('game-equipment')?.scrollIntoView({ behavior: 'smooth' })
            }}>Explore now <span aria-hidden="true">↓</span></button>
            <button type="button" className="game-button game-button-glass" onClick={() => {
              if (isPreview) onNavigate('gamezone')
              else document.getElementById('game-booking')?.scrollIntoView({ behavior: 'smooth' })
            }}>Book your session <span aria-hidden="true">↗</span></button>
          </div>
          <div className="game-hero-stats"><span><b>10</b> espaces dédiés</span><i /><span><b>4K</b> gaming nouvelle génération</span><i /><span><b>RGB</b> ambience</span></div>
        </div>
        <div className="game-hero-orb" aria-hidden="true"><span>PLAY<br />BEYOND</span></div>
      </section>

      <section className="game-spaces section" id="game-equipment">
        <div className="game-section-heading">
          <div><span className="game-eyebrow">CHOOSE YOUR ARENA</span><h2>Des espaces faits<br />pour <em>jouer autrement.</em></h2></div>
          <p>Du rétro à la réalité virtuelle, trouvez votre terrain de jeu et personnalisez votre session.</p>
        </div>
        <div className="game-space-grid">
          {featuredResources.map((resource) => (
            <EquipmentCard
              key={resource.id}
              resource={resource}
              expanded={expandedResource === resource.id}
              onDiscover={discoverEquipment}
              onBook={bookResource}
            />
          ))}
        </div>
        {!isPreview && (
          <div className="game-equipment-gallery">
            <div className="game-section-heading game-equipment-heading">
              <div><span className="game-eyebrow">THE ULTIMATE SETUP</span><h2>Gaming <em>equipment.</em></h2></div>
              <p>Chaque détail est sélectionné pour une expérience confortable, fluide et immersive.</p>
            </div>
            <div className="game-equipment-grid">
              {equipmentHighlights.map((resource) => (
                <button className="game-equipment-tile" type="button" key={resource.id} onClick={() => bookResource(resource.id)}>
                  <img src={imageUrl(resource.image, 520)} alt="" loading="lazy" />
                  <span><b>{resource.name}</b><small>{resource.equipment[0]}</small></span>
                  <i aria-hidden="true">↗</i>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      {isPreview ? (
        <div className="game-preview-cta">
          <div><span className="game-eyebrow">READY PLAYER ONE?</span><h2>Votre prochaine partie<br /><em>commence ici.</em></h2></div>
          <button type="button" className="game-button game-button-neon" onClick={() => onNavigate('gamezone')}>Discover all equipment <span aria-hidden="true">↗</span></button>
        </div>
      ) : <GameBookingForm
        resources={resources}
        bookings={bookings}
        onBooking={onBooking}
        selectedResourceId={selectedResource}
        onSelectResource={setSelectedResource}
      />}
    </div>
  )
}

export default GameZone
