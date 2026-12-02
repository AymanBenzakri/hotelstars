import { useState } from 'react'
import { isGameSlotAvailable } from './gameZoneData.js'
import './GameZone.css'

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

function GameBookingForm({ resources, bookings, onBooking, selectedResourceId }) {
  const availableResources = resources.filter((resource) => resource.available)
  const initialResourceId = selectedResourceId || availableResources[0]?.id || ''
  const [resourceId, setResourceId] = useState(initialResourceId)
  const [scheduleDefaults] = useState(initialSchedule)
  const [date, setDate] = useState(scheduleDefaults.date)
  const [startTime, setStartTime] = useState(scheduleDefaults.startTime)
  const [today] = useState(localToday)
  const [currentMinutes] = useState(() => {
    const now = new Date()
    return now.getHours() * 60 + now.getMinutes()
  })
  const [duration, setDuration] = useState(1)
  const [players, setPlayers] = useState(1)
  const [equipmentName, setEquipmentName] = useState(() => resources.find((item) => item.id === initialResourceId)?.equipment[0] || '')
  const [confirmation, setConfirmation] = useState(null)
  const resource = resources.find((item) => item.id === resourceId)
  const equipment = resource?.equipment || []
  const pastTimeToday = date === today && timeInMinutes(startTime) <= currentMinutes
  const slotAvailable = Boolean(
    resource
    && resource.available
    && !pastTimeToday
    && timeInMinutes(startTime) + Number(duration) * 60 <= 23 * 60
    && isGameSlotAvailable(resourceId, date, startTime, duration, bookings),
  )

  const selectResource = (event) => {
    const nextResource = resources.find((item) => item.id === event.target.value)
    setResourceId(event.target.value)
    setEquipmentName(nextResource?.equipment[0] || '')
    setPlayers((currentPlayers) => Math.min(currentPlayers, nextResource?.maxPlayers || 1))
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
        <label><span>Date</span><input type="date" min={today} value={date} onChange={(event) => { setDate(event.target.value); setConfirmation(null) }} required /></label>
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
        key={selectedResource || 'default'}
        resources={resources}
        bookings={bookings}
        onBooking={onBooking}
        selectedResourceId={selectedResource}
      />}
    </div>
  )
}

export default GameZone
