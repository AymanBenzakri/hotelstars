import { useCallback, useEffect, useState } from 'react'
import LoadingScreen from './components/LoadingScreen.jsx'
import GameZone, { GameZoneAdmin } from './components/GameZone.jsx'
import { INITIAL_GAME_RESOURCES, isGameSlotAvailable } from './components/gameZoneData.js'
import './App.css'

const STORAGE_KEY = 'hotel-star-data-v1'
const today = new Date()
const currentYear = today.getFullYear()
const dateValue = (offset = 0) => {
  const date = new Date(today)
  date.setDate(date.getDate() + offset)
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10)
}

const initialRooms = [
  { id: 'standard', name: 'Chambre Standard', price: 850, guests: 2, size: 28, image: 'photo-1611892440504-42a792e24d32', description: 'Un cocon lumineux aux matières naturelles, idéal pour une escapade à deux.', amenities: ['Lit queen size', 'Wi-Fi haut débit', 'Climatisation', 'Salle de bain'], available: true },
  { id: 'deluxe', name: 'Chambre Deluxe', price: 1250, guests: 2, size: 36, image: 'photo-1590490360182-c33d57733427', description: 'Un espace généreux ouvert sur le patio, pensé pour ralentir et se ressourcer.', amenities: ['Lit king size', 'Vue patio', 'Minibar', 'Douche à l’italienne'], available: true },
  { id: 'premium', name: 'Chambre Premium', price: 1750, guests: 3, size: 44, image: 'photo-1616486338812-3dadae4b4ace', description: 'Une chambre élégante aux détails artisanaux, avec un coin salon accueillant.', amenities: ['Lit king size', 'Coin salon', 'Terrasse privée', 'Minibar'], available: true },
  { id: 'junior', name: 'Suite Junior', price: 2400, guests: 3, size: 58, image: 'photo-1600210492486-724fe5c67fb0', description: 'Un refuge raffiné avec salon séparé et vue sur les jardins du riad.', amenities: ['Salon séparé', 'Terrasse', 'Baignoire', 'Service en chambre'], available: true },
  { id: 'royal', name: 'Suite Royale', price: 4200, guests: 4, size: 92, image: 'photo-1613490493576-7fde63acd811', description: 'L’expérience signature : volumes généreux, piscine privée et service dédié.', amenities: ['Piscine privée', 'Terrasse panoramique', 'Salon', 'Service majordome'], available: true },
]

const initialServices = [
  { name: 'Restaurant gastronomique', icon: '✳', description: 'Saveurs marocaines de saison et cuisine ouverte.', available: true },
  { name: 'Piscine extérieure', icon: '◉', description: 'Bassin chauffé au cœur d’un jardin luxuriant.', available: true },
  { name: 'Spa & hammam', icon: '❋', description: 'Rituels traditionnels, massages et soins sur mesure.', available: true },
  { name: 'Salle de sport', icon: '⌁', description: 'Équipement complet, ouvert chaque jour.', available: true },
  { name: 'Parking privé', icon: 'P', description: 'Stationnement sécurisé sur réservation.', available: true },
  { name: 'Wi-Fi haut débit', icon: '⌁', description: 'Connexion rapide dans tout l’établissement.', available: true },
  { name: 'Service en chambre', icon: '◷', description: 'Une attention délicate, à toute heure.', available: true },
  { name: 'Salon de réception', icon: '◇', description: 'Un cadre inspirant pour vos événements.', available: true },
]

const galleryImages = [
  { title: 'Suite Royale', category: 'Chambres', image: 'photo-1611892440504-42a792e24d32' },
  { title: 'Le patio', category: 'Extérieurs', image: 'photo-1600210492486-724fe5c67fb0' },
  { title: 'La piscine', category: 'Piscine', image: 'photo-1571896349842-33c89424de2d' },
  { title: 'Table du jardin', category: 'Restaurant', image: 'photo-1414235077428-338989a2e8c0' },
  { title: 'Hammam', category: 'Spa', image: 'photo-1540555700478-4be289fbecef' },
  { title: 'L’art de recevoir', category: 'Réception', image: 'photo-1600607687939-ce8a6c25118c' },
]

const translations = {
  fr: { home: 'Accueil', rooms: 'Chambres', services: 'Services', gallery: 'Galerie', about: 'À propos', contact: 'Contact', gamezone: 'Game Zone', book: 'Réserver', search: 'Rechercher une chambre', arrivals: 'Arrivée', departures: 'Départ', adults: 'Adultes', children: 'Enfants', explore: 'Découvrir les chambres', admin: 'Espace admin' },
  en: { home: 'Home', rooms: 'Rooms', services: 'Services', gallery: 'Gallery', about: 'About', contact: 'Contact', gamezone: 'Game Zone', book: 'Book now', search: 'Find a room', arrivals: 'Check-in', departures: 'Check-out', adults: 'Adults', children: 'Children', explore: 'Explore rooms', admin: 'Admin area' },
  ar: { home: 'الرئيسية', rooms: 'الغرف', services: 'الخدمات', gallery: 'معرض الصور', about: 'من نحن', contact: 'اتصل بنا', gamezone: 'منطقة الألعاب', book: 'احجز الآن', search: 'ابحث عن غرفة', arrivals: 'الوصول', departures: 'المغادرة', adults: 'الكبار', children: 'الأطفال', explore: 'اكتشف الغرف', admin: 'الإدارة' },
}

const emptyData = () => ({
  rooms: initialRooms,
  reservations: [],
  messages: [],
  favorites: [],
  services: initialServices,
  reviews: [],
  accounts: [],
  gameResources: INITIAL_GAME_RESOURCES,
  gameBookings: [],
})

const initialState = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return emptyData()
    return { ...emptyData(), ...JSON.parse(saved) }
  } catch (error) {
    console.warn('Impossible de lire les données locales de Hotel Star.', error)
    return emptyData()
  }
}

const imageUrl = (id, width = 1000) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`
const money = (amount) => `${Number(amount || 0).toLocaleString('fr-FR')} MAD`
const nightsBetween = (start, end) => Math.max(0, Math.round((new Date(`${end}T00:00:00`) - new Date(`${start}T00:00:00`)) / 86400000))
const makeId = (prefix) => `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`
const hashPassword = async (password, salt) => {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', salt: new TextEncoder().encode(salt), iterations: 100000, hash: 'SHA-256' }, key, 256)
  return Array.from(new Uint8Array(bits), (byte) => byte.toString(16).padStart(2, '0')).join('')
}
const makeSalt = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (byte) => byte.toString(16).padStart(2, '0')).join('')

function Logo({ light = false }) {
  return <span className={`logo ${light ? 'logo-light' : ''}`}><span className="logo-star">✦</span><span className="logo-type">HOTEL <b>STAR</b><small>MARRAKECH · MAROC</small></span></span>
}

function Icon({ name }) {
  const paths = {
    arrow: <><path d="M4 10h12M11 5l5 5-5 5" /></>,
    heart: <path d="M17.5 4.8a4.2 4.2 0 0 0-5.9 0L10 6.4 8.4 4.8a4.2 4.2 0 0 0-5.9 5.9l1.6 1.6L10 18l5.9-5.7 1.6-1.6a4.2 4.2 0 0 0 0-5.9Z" />,
    close: <><path d="m5 5 10 10M15 5 5 15" /></>,
  }
  return <svg className="icon" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function StatCard({ label, value, note, icon }) {
  return <article className="stat-card"><span className="stat-icon">{icon}</span><p>{label}</p><strong>{value}</strong><small>{note}</small></article>
}

function ReservationTable({ rows, onStatus, onDelete }) {
  return rows.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Réservation</th><th>Client</th><th>Dates</th><th>Total</th><th>Statut</th><th>Actions</th></tr></thead><tbody>{rows.map((item) => <tr key={item.id}><td><b>{item.id}</b><small>{item.roomName}</small></td><td>{item.firstName} {item.lastName}<small>{item.email}</small></td><td>{item.checkIn}<small>au {item.checkOut}</small></td><td>{money(item.total)}</td><td><select className={`status-select ${item.status === 'Confirmée' ? 'status-confirmed' : item.status === 'Annulée' ? 'status-cancelled' : ''}`} value={item.status} onChange={(event) => onStatus(item.id, event.target.value)}><option>Confirmée</option><option>En attente</option><option>Annulée</option></select></td><td className="table-actions"><button type="button" onClick={() => onDelete(item.id)}>Supprimer</button></td></tr>)}</tbody></table></div> : <div className="admin-empty">Aucune réservation pour le moment.</div>
}

function App() {
  const [data, setData] = useState(initialState)
  const [loadingComplete, setLoadingComplete] = useState(false)
  const [page, setPage] = useState('home')
  const [language, setLanguage] = useState('fr')
  const [menuOpen, setMenuOpen] = useState(false)
  const [notice, setNotice] = useState('')
  const [roomFilter, setRoomFilter] = useState('')
  const [favoriteOnly, setFavoriteOnly] = useState(false)
  const [galleryFilter, setGalleryFilter] = useState('Tout')
  const [lightbox, setLightbox] = useState(null)
  const [selectedRoom, setSelectedRoom] = useState('standard')
  const [checkIn, setCheckIn] = useState(dateValue(7))
  const [checkOut, setCheckOut] = useState(dateValue(10))
  const [adults, setAdults] = useState(2)
  const [children, setChildren] = useState(0)
  const [bookingResult, setBookingResult] = useState(null)
  const [reviewSent, setReviewSent] = useState(false)
  const [adminTab, setAdminTab] = useState('dashboard')
  const [adminSearch, setAdminSearch] = useState('')
  const [roomDraft, setRoomDraft] = useState(null)
  const [selectedGameResource, setSelectedGameResource] = useState('ps5')
  const [contactSent, setContactSent] = useState(false)
  const [accountMode, setAccountMode] = useState('login')
  const [account, setAccount] = useState(null)
  const [showAccount, setShowAccount] = useState(false)
  const t = translations[language]
  const nights = nightsBetween(checkIn, checkOut)
  const selectedRoomData = data.rooms.find((room) => room.id === selectedRoom) || data.rooms[0]
  const total = (selectedRoomData?.price || 0) * nights
  const dir = language === 'ar' ? 'rtl' : 'ltr'
  const finishLoading = useCallback(() => setLoadingComplete(true), [])

  useEffect(() => {
    document.documentElement.lang = language
    document.documentElement.dir = dir
  }, [language, dir])

  useEffect(() => {
    if (!notice) return undefined
    const timer = window.setTimeout(() => setNotice(''), 4800)
    return () => window.clearTimeout(timer)
  }, [notice])

  useEffect(() => {
    const revealTargets = document.querySelectorAll([
      '.app main > section',
      '.app main .room-card',
      '.app main .service-card',
      '.app main .gallery-tile',
      '.app main .values-grid article',
      '.app main .admin-sidebar',
      '.app main .admin-topbar',
      '.app main .stat-card',
      '.app main .admin-panel',
      '.app main .admin-service-row',
      '.app main .admin-message',
      '.app main .admin-disclaimer',
      '.app main .game-hero',
      '.app main .game-spaces',
      '.app main .game-space-card',
      '.app main .game-equipment-tile',
      '.app main .game-booking-panel',
    ].join(', '))

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) {
      revealTargets.forEach((element) => element.classList.add('is-revealed'))
      return undefined
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-revealed')
          observer.unobserve(entry.target)
        }
      })
    }, { threshold: 0.12, rootMargin: '0px 0px -35px 0px' })

    revealTargets.forEach((element) => {
      if (!element.classList.contains('is-revealed')) {
        element.classList.add('reveal-ready')
        observer.observe(element)
      }
    })

    return () => observer.disconnect()
  }, [page, adminTab, galleryFilter, roomFilter, favoriteOnly, data.rooms.length, data.services.length, data.reservations.length, data.messages.length, data.reviews.length, data.accounts.length, data.gameResources, data.gameBookings, bookingResult, showAccount, lightbox])

  const navigate = (nextPage) => {
    setPage(nextPage)
    setMenuOpen(false)
    setBookingResult(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const updateData = (change) => {
    const updated = { ...data, ...change }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
    } catch (error) {
      console.error('Échec de sauvegarde locale Hotel Star.', error)
      setNotice('La sauvegarde locale a échoué. Vérifiez l’espace disponible dans votre navigateur.')
      return false
    }
    setData(updated)
    return true
  }
  const navigateGameZone = (nextPage, resourceId) => {
    if (resourceId) setSelectedGameResource(resourceId)
    navigate(nextPage)
  }
  const handleGameBooking = (draft) => {
    const resource = data.gameResources.find((item) => item.id === draft.resourceId)
    const startMinutes = draft.startTime.split(':').reduce((total, part) => total * 60 + Number(part), 0)
    const endMinutes = startMinutes + Number(draft.duration) * 60
    const startsAt = new Date(`${draft.date}T${draft.startTime}:00`)

    if (!resource || !resource.available || !resource.equipment.includes(draft.equipmentName)) {
      setNotice('Cet équipement n’est pas disponible. Choisissez un autre espace Gaming.')
      return null
    }
    if (!Number.isFinite(startsAt.getTime()) || startsAt <= new Date() || startMinutes < 10 * 60 || endMinutes > 23 * 60) {
      setNotice('Choisissez un créneau futur compris dans les horaires d’ouverture, de 10 h à 23 h.')
      return null
    }
    if (!Number.isInteger(draft.duration) || draft.duration < 1 || draft.duration > 4 || !Number.isInteger(draft.players) || draft.players < 1 || draft.players > resource.maxPlayers) {
      setNotice('La durée ou le nombre de joueurs sélectionné est invalide pour cet équipement.')
      return null
    }
    if (!isGameSlotAvailable(resource.id, draft.date, draft.startTime, draft.duration, data.gameBookings)) {
      setNotice('Cet équipement vient d’être réservé sur ce créneau. Choisissez une autre heure.')
      return null
    }

    const reference = makeId('GZ')
    const booking = {
      id: reference,
      reference,
      resourceId: resource.id,
      resourceName: resource.name,
      equipmentName: draft.equipmentName,
      date: draft.date,
      startTime: draft.startTime,
      duration: draft.duration,
      players: draft.players,
      fullName: draft.fullName,
      email: draft.email,
      total: resource.price * draft.duration,
      status: 'Confirmée',
      createdAt: new Date().toISOString(),
    }

    if (!updateData({ gameBookings: [booking, ...data.gameBookings] })) return null
    setNotice(`Session Gaming confirmée · ${reference}`)
    return booking
  }
  const goToReservation = (roomId = selectedRoom) => {
    setSelectedRoom(roomId)
    setBookingResult(null)
    navigate('reservation')
  }
  const findRooms = (event) => {
    event.preventDefault()
    if (checkOut <= checkIn) {
      setNotice('La date de départ doit être après la date d’arrivée.')
      return
    }
    navigate('rooms')
  }

  const roomIsAvailable = (roomId) => !data.reservations.some((reservation) =>
    reservation.roomId === roomId
      && reservation.status !== 'Annulée'
      && checkIn < reservation.checkOut
      && checkOut > reservation.checkIn,
  )

  const submitBooking = (event) => {
    event.preventDefault()
    if (!nights || checkOut <= checkIn) {
      setNotice('Veuillez choisir une date de départ après la date d’arrivée.')
      return
    }
    if (!roomIsAvailable(selectedRoom)) {
      setNotice('Cette chambre est déjà réservée sur ces dates. Choisissez une autre catégorie ou période.')
      return
    }
    if (adults + children > selectedRoomData.guests) {
      setNotice(`Cette chambre accueille au maximum ${selectedRoomData.guests} personnes.`)
      return
    }
    const form = new FormData(event.currentTarget)
    const reservation = {
      id: makeId('HS'), roomId: selectedRoom, roomName: selectedRoomData.name,
      checkIn, checkOut, nights, adults: Number(adults), children: Number(children),
      total, status: 'Confirmée', createdAt: new Date().toISOString(),
      firstName: form.get('firstName').trim(), lastName: form.get('lastName').trim(),
      email: form.get('email').trim(), phone: form.get('phone').trim(),
    }
    if (!updateData({ reservations: [reservation, ...data.reservations] })) return
    setBookingResult(reservation)
    setAccount({ name: `${reservation.firstName} ${reservation.lastName}`, email: reservation.email })
  }

  const sendContact = (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const message = {
      id: makeId('MSG'), name: form.get('name').trim(), email: form.get('email').trim(),
      subject: form.get('subject'), content: form.get('message').trim(),
      date: new Date().toISOString(), status: 'Nouveau',
    }
    if (!updateData({ messages: [message, ...data.messages] })) return
    event.currentTarget.reset()
    setContactSent(true)
    setNotice('Votre message a bien été enregistré. Notre équipe revient vers vous rapidement.')
  }

  const submitReview = (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const review = {
      id: makeId('REV'),
      name: `${bookingResult.firstName} ${bookingResult.lastName}`,
      rating: Number(form.get('rating')),
      content: form.get('content').trim(),
      date: new Date().toLocaleDateString('fr-FR'),
    }
    if (!updateData({ reviews: [review, ...data.reviews] })) return
    setReviewSent(true)
    setNotice('Merci pour votre avis. Il est enregistré dans l’espace admin.')
  }

  const openAccount = async (event) => {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const email = form.get('email').trim().toLowerCase()
    const name = form.get('name')?.trim() || email.split('@')[0]
    const password = form.get('password')
    let accountName = name
    try {
      const existingAccount = data.accounts.find((member) => member.email === email)
      if (accountMode === 'register') {
        if (existingAccount) {
          setNotice('Un compte existe déjà avec cette adresse e-mail.')
          return
        }
        const salt = makeSalt()
        const passwordHash = await hashPassword(password, salt)
        if (!updateData({ accounts: [...data.accounts, { email, name, salt, passwordHash }] })) return
      } else {
        if (!existingAccount || await hashPassword(password, existingAccount.salt) !== existingAccount.passwordHash) {
          setNotice('E-mail ou mot de passe incorrect.')
          return
        }
        accountName = existingAccount.name
      }
    } catch (error) {
      console.error('Échec de création ou de connexion au compte local.', error)
      setNotice('La gestion des comptes nécessite un navigateur compatible et un stockage local disponible.')
      return
    }
    setAccount({ email, name: accountName })
    setShowAccount(false)
    setNotice(`Bienvenue${name ? `, ${name}` : ''} !`)
  }

  const toggleFavorite = (roomId) => {
    const favorites = data.favorites.includes(roomId)
      ? data.favorites.filter((id) => id !== roomId)
      : [...data.favorites, roomId]
    updateData({ favorites })
  }

  const filteredRooms = data.rooms.filter((room) =>
    room.available
    && (!roomFilter || room.name.toLowerCase().includes(roomFilter.toLowerCase()))
    && (!favoriteOnly || data.favorites.includes(room.id))
    && roomIsAvailable(room.id),
  )

  const filteredReservations = data.reservations.filter((item) =>
    `${item.id} ${item.firstName} ${item.lastName} ${item.email} ${item.roomName}`.toLowerCase().includes(adminSearch.toLowerCase()),
  )

  const nav = [
    ['home', t.home], ['rooms', t.rooms], ['services', t.services],
    ['gallery', t.gallery], ['about', t.about], ['contact', t.contact], ['gamezone', t.gamezone],
  ]

  const renderBookingSearch = (compact = false) => (
    <form className={`search-panel ${compact ? 'search-panel-compact' : ''}`} onSubmit={findRooms}>
      <label><span>{t.arrivals}</span><input aria-label={t.arrivals} type="date" min={dateValue()} value={checkIn} onChange={(event) => setCheckIn(event.target.value)} required /></label>
      <label><span>{t.departures}</span><input aria-label={t.departures} type="date" min={checkIn || dateValue()} value={checkOut} onChange={(event) => setCheckOut(event.target.value)} required /></label>
      <label><span>{t.adults}</span><select value={adults} onChange={(event) => setAdults(Number(event.target.value))}>{[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n} {language === 'en' ? (n === 1 ? 'adult' : 'adults') : language === 'ar' ? 'بالغ' : (n === 1 ? 'adulte' : 'adultes')}</option>)}</select></label>
      <label><span>{t.children}</span><select value={children} onChange={(event) => setChildren(Number(event.target.value))}>{[0, 1, 2, 3].map((n) => <option key={n} value={n}>{n} {language === 'en' ? (n === 1 ? 'child' : 'children') : language === 'ar' ? 'أطفال' : (n === 1 ? 'enfant' : 'enfants')}</option>)}</select></label>
      <button className="button button-gold" type="submit">{t.search}<Icon name="arrow" /></button>
    </form>
  )

  const renderRoomCard = (room, featured = false) => (
    <article className={`room-card ${featured ? 'room-card-featured' : ''}`} key={room.id}>
      <div className="room-image-wrap">
        <img src={imageUrl(room.image, 900)} alt={room.name} loading="lazy" />
        <button className={`favorite-button ${data.favorites.includes(room.id) ? 'is-favorite' : ''}`} type="button" aria-label={data.favorites.includes(room.id) ? 'Retirer des favoris' : 'Ajouter aux favoris'} onClick={() => toggleFavorite(room.id)}><Icon name="heart" /></button>
        <span className="room-price">{money(room.price)} <small>/ nuit</small></span>
      </div>
      <div className="room-card-info">
        <div className="room-meta">{room.size} m² <span>·</span> Jusqu’à {room.guests} pers.</div>
        <h3>{room.name}</h3>
        <p>{room.description}</p>
        <div className="amenity-list">{room.amenities.slice(0, 3).map((amenity) => <span key={amenity}>{amenity}</span>)}</div>
        <button className="text-button" type="button" onClick={() => goToReservation(room.id)}>Réserver cette chambre <Icon name="arrow" /></button>
      </div>
    </article>
  )

  const renderHome = () => (
    <>
      <section className="hero">
        <div className="hero-backdrop" />
        <div className="hero-overlay" />
        <div className="hero-copy">
          <div className="eyebrow eyebrow-light"><span /> RIAD DE LUXE · MARRAKECH</div>
          <h1>Le luxe<br />a son <em>étoile.</em></h1>
          <p>Un refuge confidentiel au cœur de la ville ocre.<br />L’hospitalité marocaine, dans toute sa splendeur.</p>
          <button className="button button-gold" type="button" onClick={() => navigate('rooms')}>{t.explore}<Icon name="arrow" /></button>
        </div>
        <div className="hero-bottom"><span>31°37' N — 7°59' W</span><span>UNE ADRESSE RARE, DEPUIS 1988</span></div>
        <span className="hero-star" aria-hidden="true">✦</span>
      </section>
      <section className="booking-section">{renderBookingSearch()}</section>
      <section className="section section-intro">
        <div className="section-kicker">L’ART DE RECEVOIR <span>01 — 04</span></div>
        <div className="intro-layout">
          <div className="intro-title"><div className="eyebrow">Une oasis en ville</div><h2>Un séjour<br />hors du <em>temps.</em></h2></div>
          <div className="intro-text"><p>Au détour des ruelles de la médina, HOTEL STAR dévoile un riad d’exception où l’élégance contemporaine rencontre l’âme marocaine. Patios baignés de soleil, zelliges façonnés à la main et service attentif : chaque détail invite à savourer l’instant.</p><button className="text-button" type="button" onClick={() => navigate('about')}>Découvrir notre histoire <Icon name="arrow" /></button></div>
          <div className="intro-image"><img src={imageUrl('photo-1600210492486-724fe5c67fb0', 1100)} alt="Salon du riad HOTEL STAR" loading="lazy" /><span>LA BEAUTÉ DES CHOSES SIMPLES</span></div>
        </div>
      </section>
      <section className="section featured-section">
        <div className="section-heading"><div><div className="eyebrow">Des nuits d’exception</div><h2>Nos <em>chambres</em></h2></div><button className="text-button" type="button" onClick={() => navigate('rooms')}>Toutes les chambres <Icon name="arrow" /></button></div>
        <div className="room-grid room-grid-featured">{data.rooms.slice(1, 4).map((room) => renderRoomCard(room, true))}</div>
      </section>
      <GameZone variant="preview" resources={data.gameResources} bookings={data.gameBookings} onBooking={handleGameBooking} onNavigate={navigateGameZone} />
      <section className="home-experience">
        <div className="experience-image"><img src={imageUrl('photo-1571896349842-33c89424de2d', 1200)} alt="Piscine du riad" loading="lazy" /></div>
        <div className="experience-panel"><div className="eyebrow">Le privilège de choisir</div><h2>Chaque instant<br />a son <em>rituel.</em></h2><p>Un plongeon au calme, un soin au hammam, un dîner sous les étoiles. Laissez-vous porter par les plaisirs simples et précieux.</p><button className="text-button" type="button" onClick={() => navigate('services')}>Explorer nos services <Icon name="arrow" /></button><span className="experience-number">02</span></div>
      </section>
      <section className="section testimonial-section">
        <div className="eyebrow">Ils en parlent mieux que nous</div>
        <div className="testimonial-stars">★★★★★</div>
        <blockquote>« Une parenthèse enchantée. Le charme du lieu, la délicatesse du service… nous avons déjà envie de revenir. »</blockquote>
        <div className="testimonial-author"><span className="author-avatar">ÉM</span><span><b>Émilie M.</b><small>Séjour en couple · Paris</small></span></div>
        <div className="testimonial-dots"><i className="active" /><i /><i /></div>
      </section>
      <section className="home-cta"><div><div className="eyebrow eyebrow-light">Votre prochain souvenir</div><h2>Marrakech vous<br /><em>attend.</em></h2></div><button className="button button-gold" type="button" onClick={() => navigate('reservation')}>{t.book}<Icon name="arrow" /></button></section>
    </>
  )

  function PageHero({ title, subtitle, image }) {
    return <section className="page-hero" style={{ backgroundImage: `linear-gradient(90deg,rgba(13,13,12,.73),rgba(13,13,12,.18)),url(${imageUrl(image, 1600)})` }}><div className="page-hero-copy"><div className="eyebrow eyebrow-light">HOTEL STAR · MARRAKECH</div><h1>{title}</h1><p>{subtitle}</p></div></section>
  }

  const renderRoomsContent = () => (
    <>
      <PageHero title="Nos chambres" subtitle="Un écrin pour chaque envie." image="photo-1611892440504-42a792e24d32" />
      <section className="section rooms-page-content">
        <div className="section-heading rooms-heading"><div><div className="eyebrow">Confort pensé pour vous</div><h2>Choisissez votre <em>écrin.</em></h2></div><div className="room-filters"><input aria-label="Rechercher une chambre" placeholder="Rechercher une chambre…" value={roomFilter} onChange={(event) => setRoomFilter(event.target.value)} /><button className={favoriteOnly ? 'filter-chip active' : 'filter-chip'} type="button" onClick={() => setFavoriteOnly(!favoriteOnly)}><Icon name="heart" /> Favoris ({data.favorites.length})</button></div></div>
        {filteredRooms.length ? <div className="room-grid">{filteredRooms.map((room) => renderRoomCard(room))}</div> : <div className="empty-state"><span>✦</span><h3>Aucune chambre disponible</h3><p>Essayez d’autres dates ou désactivez le filtre favoris.</p></div>}
      </section>
      <section className="section room-search-cta"><h2>Vos dates sont déjà en tête ?</h2>{renderBookingSearch(true)}</section>
    </>
  )

  const renderReservation = () => (
    <>
      <PageHero title="Votre séjour" subtitle="Laissez-nous prendre soin du reste." image="photo-1600607687939-ce8a6c25118c" />
      <section className="section booking-page">
        {bookingResult ? (
          <div className="confirmation-card">
            <span className="confirmation-icon">✓</span><div className="eyebrow">Réservation confirmée</div><h2>Merci, {bookingResult.firstName}.</h2><p>Votre escapade chez HOTEL STAR est réservée. Un récapitulatif est associé à votre réservation locale.</p>
            <div className="confirmation-details"><span>Numéro de réservation</span><b>{bookingResult.id}</b><span>Chambre</span><b>{bookingResult.roomName}</b><span>Dates</span><b>{bookingResult.checkIn} — {bookingResult.checkOut} ({bookingResult.nights} nuits)</b><span>Total estimé</span><b>{money(bookingResult.total)}</b></div>
            <p className="demo-note">Démo sans paiement ni envoi d’e-mail : cette réservation est conservée sur cet appareil.</p>
            {reviewSent ? <p className="success-text">Merci pour votre avis !</p> : <form className="review-form" onSubmit={submitReview}><h3>Comment était votre séjour ?</h3><div className="review-fields"><label className="form-control"><span>Votre note</span><select name="rating"><option value="5">5 — Exceptionnel</option><option value="4">4 — Très bien</option><option value="3">3 — Bien</option><option value="2">2 — À améliorer</option><option value="1">1 — Décevant</option></select></label><label className="form-control"><span>Votre avis</span><textarea name="content" rows="3" required minLength="8" /></label></div><button className="button button-gold" type="submit">Envoyer mon avis <Icon name="arrow" /></button></form>}
            <button className="button button-dark" type="button" onClick={() => navigate('home')}>Retour à l’accueil <Icon name="arrow" /></button>
          </div>
        ) : (
          <div className="reservation-layout">
            <div className="reservation-form-wrap">
              <div className="eyebrow">Réservation en quelques instants</div><h2>Organisez votre <em>escapade.</em></h2>
              <form className="reservation-form" onSubmit={submitBooking}>
                <div className="form-section-title"><span>01</span> Votre séjour</div>
                <label className="form-control form-wide"><span>Catégorie de chambre</span><select value={selectedRoom} onChange={(event) => setSelectedRoom(event.target.value)}>{data.rooms.filter((room) => room.available).map((room) => <option key={room.id} value={room.id}>{room.name} — {money(room.price)} / nuit</option>)}</select></label>
                <div className="form-row"><label className="form-control"><span>Date d’arrivée</span><input type="date" min={dateValue()} value={checkIn} onChange={(event) => setCheckIn(event.target.value)} required /></label><label className="form-control"><span>Date de départ</span><input type="date" min={checkIn} value={checkOut} onChange={(event) => setCheckOut(event.target.value)} required /></label></div>
                <div className="form-row"><label className="form-control"><span>Adultes</span><select value={adults} onChange={(event) => setAdults(Number(event.target.value))}>{[1, 2, 3, 4].map((n) => <option key={n}>{n}</option>)}</select></label><label className="form-control"><span>Enfants</span><select value={children} onChange={(event) => setChildren(Number(event.target.value))}>{[0, 1, 2, 3].map((n) => <option key={n}>{n}</option>)}</select></label></div>
                <div className="form-section-title"><span>02</span> Vos coordonnées</div>
                <div className="form-row"><label className="form-control"><span>Prénom</span><input name="firstName" autoComplete="given-name" required /></label><label className="form-control"><span>Nom</span><input name="lastName" autoComplete="family-name" required /></label></div>
                <label className="form-control form-wide"><span>Adresse e-mail</span><input name="email" type="email" autoComplete="email" required /></label>
                <label className="form-control form-wide"><span>Téléphone</span><input name="phone" type="tel" autoComplete="tel" required /></label>
                <label className="consent"><input type="checkbox" required /> J’accepte d’être contacté au sujet de cette réservation.</label>
                <button className="button button-gold full-button" type="submit">Confirmer la réservation · {money(total)} <Icon name="arrow" /></button>
              </form>
              <p className="demo-note">Aucun paiement n’est effectué. Les données restent dans le stockage local de votre navigateur.</p>
            </div>
            <aside className="reservation-summary"><img src={imageUrl(selectedRoomData?.image || initialRooms[0].image, 900)} alt={selectedRoomData?.name} /><div className="summary-body"><div className="eyebrow">Votre sélection</div><h3>{selectedRoomData?.name}</h3><p>{selectedRoomData?.description}</p><div className="summary-line"><span>{money(selectedRoomData?.price)} × {nights} nuit(s)</span><b>{money(total)}</b></div><div className="summary-line summary-total"><span>Total estimé</span><b>{money(total)}</b></div><small>Taxes et conditions à confirmer auprès de l’hôtel.</small></div></aside>
          </div>
        )}
        {data.reservations.length > 0 && !bookingResult && <div className="booking-history"><h3>Historique de vos réservations</h3>{data.reservations.slice(0, 5).map((item) => <div className="history-row" key={item.id}><div><b>{item.roomName}</b><small>{item.checkIn} → {item.checkOut} · {item.id}</small></div><span className={`status-pill status-${item.status === 'Confirmée' ? 'confirmed' : 'cancelled'}`}>{item.status}</span><strong>{money(item.total)}</strong></div>)}</div>}
      </section>
    </>
  )

  const renderServices = () => (
    <>
      <PageHero title="L’art de vivre" subtitle="Des attentions qui font toute la différence." image="photo-1571896349842-33c89424de2d" />
      <section className="section"><div className="section-heading"><div><div className="eyebrow">Un séjour sans compromis</div><h2>Tout est pensé<br />pour <em>vous.</em></h2></div><p className="heading-note">Du premier café au dernier rayon de soleil, notre équipe veille à rendre chaque instant précieux.</p></div>
        <div className="services-grid">{data.services.map((service) => <article className="service-card" key={service.name}><span className="service-icon">{service.icon}</span><h3>{service.name}</h3><p>{service.description}</p><span className="service-availability">{service.available ? 'Disponible sur place' : 'Temporairement indisponible'}</span></article>)}</div>
      </section>
    </>
  )

  const renderGallery = () => {
    const categories = ['Tout', ...new Set(galleryImages.map((item) => item.category))]
    const images = galleryImages.filter((item) => galleryFilter === 'Tout' || item.category === galleryFilter)
    return <>
      <PageHero title="L’esprit des lieux" subtitle="Une invitation à découvrir, image après image." image="photo-1600607687939-ce8a6c25118c" />
      <section className="section gallery-section"><div className="section-heading"><div><div className="eyebrow">Galerie</div><h2>Un lieu à <em>contempler.</em></h2></div><div className="gallery-filters">{categories.map((category) => <button key={category} className={galleryFilter === category ? 'filter-chip active' : 'filter-chip'} type="button" onClick={() => setGalleryFilter(category)}>{category}</button>)}</div></div>
        <div className="gallery-grid">{images.map((image, index) => <button key={image.title} className={`gallery-tile gallery-tile-${index % 4}`} type="button" onClick={() => setLightbox(image)}><img src={imageUrl(image.image, 1000)} alt={image.title} loading="lazy" /><span>{image.title} <small>{image.category}</small></span></button>)}</div>
      </section>
    </>
  }

  const renderAbout = () => (
    <>
      <PageHero title="Une histoire d’étoile" subtitle="L’hospitalité marocaine, avec une âme contemporaine." image="photo-1600210492486-724fe5c67fb0" />
      <section className="section about-story"><div className="eyebrow">Depuis 1988 · Marrakech</div><h2>Une maison, des rencontres,<br /><em>mille histoires.</em></h2><div className="about-copy"><p>HOTEL STAR est né d’une maison de famille au cœur de la médina. Restauré avec passion par des artisans de Marrakech, le riad a gardé son âme : le patio comme cœur battant, les matières locales et l’accueil comme une seconde nature.</p><p>Notre mission est simple : offrir un luxe généreux, profondément humain, où chaque voyageur se sent accueilli comme un invité. Nous travaillons avec les artisans et producteurs du quartier pour faire vivre une hospitalité sincère et ancrée.</p></div><div className="values-grid"><article><span>01</span><h3>La sincérité</h3><p>Un accueil vrai, attentif et sans artifice.</p></article><article><span>02</span><h3>Le savoir-faire</h3><p>La beauté des gestes et des traditions locales.</p></article><article><span>03</span><h3>La douceur</h3><p>Prendre le temps de faire les choses bien.</p></article></div></section>
      <section className="team-section"><img src={imageUrl('photo-1521737711867-e3b97375f902', 1200)} alt="L’équipe HOTEL STAR" loading="lazy" /><div><div className="eyebrow eyebrow-light">L’âme de la maison</div><h2>Une équipe qui<br />vous reçoit <em>comme chez elle.</em></h2><p>Concierges, cuisiniers, artisans et femmes de chambre : chaque sourire raconte l’hospitalité de Marrakech.</p><button className="button button-gold" type="button" onClick={() => navigate('contact')}>Rencontrer notre équipe <Icon name="arrow" /></button></div></section>
    </>
  )

  const renderContact = () => (
    <>
      <PageHero title="Parlons de votre séjour" subtitle="Notre équipe est là pour vous accompagner." image="photo-1600607687939-ce8a6c25118c" />
      <section className="section contact-section"><div className="contact-info"><div className="eyebrow">Contact & accès</div><h2>Nous sommes<br />à votre <em>écoute.</em></h2><p>Une question, une demande particulière ou simplement envie d’en savoir plus ? Écrivez-nous, nous serons ravis de vous répondre.</p><div className="contact-detail"><span>Adresse</span><b>12 Derb Sidi Ahmed, Médina<br />Marrakech 40000, Maroc</b></div><div className="contact-detail"><span>Téléphone</span><a href="tel:+212524440088">+212 5 24 44 00 88</a></div><div className="contact-detail"><span>E-mail</span><a href="mailto:bonjour@hotelstar.ma">bonjour@hotelstar.ma</a></div><a className="map-link" href="https://maps.google.com/?q=Medina+Marrakech" target="_blank" rel="noreferrer">Ouvrir l’itinéraire sur Google Maps <Icon name="arrow" /></a></div>
        <form className="contact-form" onSubmit={sendContact}><div className="eyebrow">Écrivez-nous</div><label className="form-control"><span>Nom complet</span><input name="name" required /></label><label className="form-control"><span>Adresse e-mail</span><input type="email" name="email" required /></label><label className="form-control"><span>Objet</span><select name="subject"><option>Question sur un séjour</option><option>Demande de réservation</option><option>Événement privé</option><option>Autre demande</option></select></label><label className="form-control"><span>Votre message</span><textarea name="message" rows="4" required /></label><button className="button button-gold" type="submit">Envoyer le message <Icon name="arrow" /></button>{contactSent && <p className="success-text">Votre message a été enregistré. Merci !</p>}<small>Démo locale : votre message sera visible dans l’espace admin sur cet appareil.</small></form>
      </section>
    </>
  )

  const renderAdmin = () => {
    const totalRevenue = data.reservations.filter((item) => item.status !== 'Annulée').reduce((sum, item) => sum + item.total, 0)
    const uniqueClients = new Set(data.reservations.map((item) => item.email)).size
    const tabs = [['dashboard', 'Vue d’ensemble'], ['reservations', 'Réservations'], ['rooms', 'Chambres & tarifs'], ['clients', 'Clients'], ['users', 'Utilisateurs'], ['services', 'Services'], ['messages', 'Messages'], ['reviews', 'Avis clients'], ['gamezone', 'Game Zone']]
    const matches = (text) => text.toLowerCase().includes(adminSearch.toLowerCase())
    const removeReservation = (id) => {
      if (window.confirm(`Supprimer la réservation ${id} ?`)) {
        updateData({ reservations: data.reservations.filter((item) => item.id !== id) })
      }
    }
    return <section className="admin-shell">
      <aside className="admin-sidebar"><Logo light /><div className="admin-label">ESPACE ADMIN · DÉMO</div>{tabs.map(([id, label]) => <button key={id} type="button" className={adminTab === id ? 'admin-nav-item active' : 'admin-nav-item'} onClick={() => { setAdminTab(id); setAdminSearch('') }}><span>{({ dashboard: '◫', reservations: '▤', rooms: '▣', clients: '♙', services: '✧', messages: '✉' })[id]}</span>{label}</button>)}<div className="admin-security-note">Mode démonstration local<br />Sans serveur ni authentification réelle</div><button className="admin-exit" type="button" onClick={() => navigate('home')}>← Retour au site</button></aside>
      <div className="admin-main"><header className="admin-topbar"><div><span className="admin-breadcrumb">HOTEL STAR / ADMIN</span><h1>{tabs.find(([id]) => id === adminTab)?.[1]}</h1></div><label className="admin-search"><span>⌕</span><input aria-label="Rechercher dans l’espace admin" placeholder="Rechercher…" value={adminSearch} onChange={(event) => setAdminSearch(event.target.value)} /></label><span className="admin-avatar">HS</span></header>
        {adminTab === 'dashboard' && <><div className="stats-grid"><StatCard label="Réservations" value={data.reservations.length} note="Toutes les réservations" icon="▤" /><StatCard label="Chambres disponibles" value={data.rooms.filter((room) => room.available).length} note={`sur ${data.rooms.length} catégories`} icon="▣" /><StatCard label="Clients" value={uniqueClients} note="Clients uniques" icon="♙" /><StatCard label="Chiffre d’affaires" value={money(totalRevenue)} note="Réservations confirmées" icon="◈" /></div><div className="admin-panels"><section className="admin-panel"><div className="admin-panel-head"><div><span className="admin-breadcrumb">ACTIVITÉ</span><h2>Réservations récentes</h2></div><button type="button" className="text-button" onClick={() => setAdminTab('reservations')}>Tout voir <Icon name="arrow" /></button></div>{data.reservations.length ? <ReservationTable rows={data.reservations.slice(0, 5)} onStatus={(id, status) => updateData({ reservations: data.reservations.map((item) => item.id === id ? { ...item, status } : item) })} onDelete={removeReservation} /> : <div className="admin-empty">Aucune réservation enregistrée pour le moment.</div>}</section><section className="admin-panel revenue-panel"><span className="admin-breadcrumb">APERÇU DES CHAMBRES</span><h2>Catégories</h2>{data.rooms.map((room) => <div className="room-stat" key={room.id}><div><span>{room.name}</span><b>{money(room.price)}</b></div><div className="bar-track"><i style={{ width: `${Math.min(100, Math.round((room.price / 4500) * 100))}%` }} /></div></div>)}</section></div></>}
        {adminTab === 'reservations' && <section className="admin-panel full-admin-panel"><div className="admin-panel-head"><div><span className="admin-breadcrumb">SÉJOURS</span><h2>Gestion des réservations</h2></div><span className="admin-count">{filteredReservations.length} résultat(s)</span></div><ReservationTable rows={filteredReservations} onStatus={(id, status) => updateData({ reservations: data.reservations.map((item) => item.id === id ? { ...item, status } : item) })} onDelete={removeReservation} /></section>}
        {adminTab === 'rooms' && <section className="admin-panel full-admin-panel"><div className="admin-panel-head"><div><span className="admin-breadcrumb">INVENTAIRE</span><h2>Gestion des chambres</h2></div><button className="button button-dark button-small" type="button" onClick={() => setRoomDraft({ id: makeId('room'), name: '', price: 900, guests: 2, size: 30, image: initialRooms[0].image, description: '', amenities: ['Wi-Fi haut débit'], available: true })}>+ Ajouter une chambre</button></div>{roomDraft && <form className="room-edit-form" onSubmit={(event) => { event.preventDefault(); const updated = data.rooms.some((room) => room.id === roomDraft.id) ? data.rooms.map((room) => room.id === roomDraft.id ? roomDraft : room) : [...data.rooms, roomDraft]; if (!updateData({ rooms: updated })) return; setRoomDraft(null); setNotice('Chambre enregistrée.') }}><label>Nom<input required value={roomDraft.name} onChange={(event) => setRoomDraft({ ...roomDraft, name: event.target.value })} /></label><label>Prix (MAD)<input required type="number" min="0" value={roomDraft.price} onChange={(event) => setRoomDraft({ ...roomDraft, price: Number(event.target.value) })} /></label><label>Capacité<input required type="number" min="1" value={roomDraft.guests} onChange={(event) => setRoomDraft({ ...roomDraft, guests: Number(event.target.value) })} /></label><label>Surface m²<input required type="number" min="1" value={roomDraft.size} onChange={(event) => setRoomDraft({ ...roomDraft, size: Number(event.target.value) })} /></label><label className="edit-description">Description<input required value={roomDraft.description} onChange={(event) => setRoomDraft({ ...roomDraft, description: event.target.value })} /></label><div className="edit-actions"><button className="button button-gold button-small" type="submit">Enregistrer</button><button className="filter-chip" type="button" onClick={() => setRoomDraft(null)}>Annuler</button></div></form>}<div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Chambre</th><th>Capacité</th><th>Tarif / nuit</th><th>Statut</th><th>Actions</th></tr></thead><tbody>{data.rooms.filter((room) => matches(room.name)).map((room) => <tr key={room.id}><td><b>{room.name}</b></td><td>{room.guests} pers.</td><td>{money(room.price)}</td><td><button className="toggle-status" type="button" onClick={() => updateData({ rooms: data.rooms.map((entry) => entry.id === room.id ? { ...entry, available: !entry.available } : entry) })}>{room.available ? 'Disponible' : 'Indisponible'}</button></td><td className="table-actions"><button type="button" onClick={() => setRoomDraft({ ...room })}>Modifier</button><button type="button" onClick={() => { if (window.confirm(`Supprimer « ${room.name} » ?`)) updateData({ rooms: data.rooms.filter((entry) => entry.id !== room.id) }) }}>Supprimer</button></td></tr>)}</tbody></table></div></section>}
        {adminTab === 'clients' && <section className="admin-panel full-admin-panel"><div className="admin-panel-head"><div><span className="admin-breadcrumb">RELATION CLIENT</span><h2>Clients enregistrés</h2></div></div><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Client</th><th>E-mail</th><th>Téléphone</th><th>Réservations</th></tr></thead><tbody>{Array.from(new Map(data.reservations.map((item) => [item.email, item])).values()).filter((item) => matches(`${item.firstName} ${item.lastName} ${item.email}`)).map((client) => <tr key={client.email}><td><b>{client.firstName} {client.lastName}</b></td><td>{client.email}</td><td>{client.phone}</td><td>{data.reservations.filter((item) => item.email === client.email).length}</td></tr>)}</tbody></table></div>{uniqueClients === 0 && <div className="admin-empty">Les clients apparaîtront après une réservation.</div>}</section>}
        {adminTab === 'users' && <section className="admin-panel full-admin-panel"><div className="admin-panel-head"><div><span className="admin-breadcrumb">COMPTES CLIENTS</span><h2>Utilisateurs inscrits</h2></div><span className="admin-count">{data.accounts.length} compte(s)</span></div>{data.accounts.length ? <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Nom</th><th>Adresse e-mail</th><th>Inscription</th><th>Actions</th></tr></thead><tbody>{data.accounts.filter((member) => matches(`${member.name} ${member.email}`)).map((member) => <tr key={member.email}><td><b>{member.name}</b></td><td>{member.email}</td><td>Compte local</td><td className="table-actions"><button type="button" onClick={() => updateData({ accounts: data.accounts.filter((item) => item.email !== member.email) })}>Supprimer</button></td></tr>)}</tbody></table></div> : <div className="admin-empty">Aucun utilisateur inscrit.</div>}</section>}
        {adminTab === 'services' && <section className="admin-panel full-admin-panel"><div className="admin-panel-head"><div><span className="admin-breadcrumb">PRESTATIONS</span><h2>Gestion des services</h2></div></div><div className="admin-services">{data.services.map((service, index) => <div className="admin-service-row" key={service.name}><span className="service-icon">{service.icon}</span><div><b>{service.name}</b><small>{service.description}</small></div><button type="button" className="toggle-status" onClick={() => updateData({ services: data.services.map((item, i) => i === index ? { ...item, available: !item.available } : item) })}>{service.available ? 'Actif' : 'Inactif'}</button></div>)}</div></section>}
        {adminTab === 'messages' && <section className="admin-panel full-admin-panel"><div className="admin-panel-head"><div><span className="admin-breadcrumb">BOÎTE DE RÉCEPTION</span><h2>Messages des clients</h2></div></div>{data.messages.filter((message) => matches(`${message.name} ${message.email} ${message.subject}`)).length ? data.messages.filter((message) => matches(`${message.name} ${message.email} ${message.subject}`)).map((message) => <article className="admin-message" key={message.id}><div><b>{message.name}</b><span>{message.email} · {message.subject}</span><small>{new Date(message.date).toLocaleString('fr-FR')}</small></div><p>{message.content}</p><button type="button" onClick={() => updateData({ messages: data.messages.filter((item) => item.id !== message.id) })}>Archiver</button></article>) : <div className="admin-empty">Aucun message à afficher.</div>}</section>}
        {adminTab === 'reviews' && <section className="admin-panel full-admin-panel"><div className="admin-panel-head"><div><span className="admin-breadcrumb">RÉPUTATION</span><h2>Avis clients</h2></div><span className="admin-count">{data.reviews.length} avis</span></div>{data.reviews.length ? data.reviews.filter((review) => matches(`${review.name} ${review.content}`)).map((review) => <article className="admin-message" key={review.id}><div><b>{review.name}</b><span>{review.rating}/5 · {review.date}</span></div><p>{review.content}</p><button type="button" onClick={() => updateData({ reviews: data.reviews.filter((item) => item.id !== review.id) })}>Supprimer</button></article>) : <div className="admin-empty">Aucun avis reçu pour le moment.</div>}</section>}
        {adminTab === 'gamezone' && <GameZoneAdmin
          resources={data.gameResources}
          bookings={data.gameBookings}
          onResourceUpdate={(updatedResource) => {
            if (updateData({ gameResources: data.gameResources.map((item) => item.id === updatedResource.id ? updatedResource : item) })) {
              setNotice(`${updatedResource.name} mis à jour.`)
            }
          }}
          onBookingStatus={(id, status) => {
            const gameBookings = data.gameBookings.map((booking) => booking.id === id ? { ...booking, status } : booking)
            if (updateData({ gameBookings })) setNotice('Statut de la session mis à jour.')
          }}
        />}
        <p className="admin-disclaimer">Espace de démonstration : les données sont locales à ce navigateur. Aucune authentification, synchronisation ou sauvegarde serveur n’est configurée.</p>
      </div>
    </section>
  }

  const renderPage = () => {
    if (page === 'rooms') return renderRoomsContent()
    if (page === 'reservation') return renderReservation()
    if (page === 'gamezone') return <GameZone variant="full" resources={data.gameResources} bookings={data.gameBookings} onBooking={handleGameBooking} onNavigate={navigateGameZone} selectedResourceId={selectedGameResource} />
    if (page === 'services') return renderServices()
    if (page === 'gallery') return renderGallery()
    if (page === 'about') return renderAbout()
    if (page === 'contact') return renderContact()
    if (page === 'admin') return renderAdmin()
    return renderHome()
  }

  return <div className={`app app-${page}`} dir={dir}>
    {!loadingComplete && <LoadingScreen onComplete={finishLoading} />}
    {page !== 'admin' && <>
      <div className="topline"><span>✦ &nbsp; UNE ADRESSE CONFIDENTIELLE AU CŒUR DE MARRAKECH</span><div><a href="tel:+212524440088">+212 5 24 44 00 88</a><span className="topline-separator">|</span><label className="language-select"><span className="visually-hidden">Langue</span><select value={language} onChange={(event) => setLanguage(event.target.value)} aria-label="Choisir la langue"><option value="fr">FR</option><option value="en">EN</option><option value="ar">ع</option></select></label></div></div>
      <header className="site-header"><button className="brand-button" type="button" onClick={() => navigate('home')} aria-label="HOTEL STAR, accueil"><Logo /></button><button className="mobile-menu-toggle" type="button" aria-label="Ouvrir le menu" aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}><span /><span /></button><nav className={menuOpen ? 'main-nav is-open' : 'main-nav'}>{nav.map(([id, label]) => <button key={id} className={page === id ? 'active' : ''} type="button" onClick={() => navigate(id)}>{label}</button>)}<button className="nav-book" type="button" onClick={() => goToReservation()}>{t.book}<Icon name="arrow" /></button><button className="account-link" type="button" onClick={() => setShowAccount(true)}>{account ? account.name.split(' ')[0] : 'Mon compte'}</button></nav></header>
    </>}
    <main key={page} className="page-transition">{renderPage()}</main>
    {page !== 'admin' && <footer className="site-footer"><div className="footer-main"><div className="footer-brand"><button className="brand-button" type="button" onClick={() => navigate('home')}><Logo light /></button><p>Une oasis de sérénité dans la ville ocre.<br />12 Derb Sidi Ahmed, Marrakech, Maroc</p><div className="social-links"><a href="https://www.instagram.com/" target="_blank" rel="noreferrer" aria-label="Instagram">ig</a><a href="https://www.facebook.com/" target="_blank" rel="noreferrer" aria-label="Facebook">f</a><a href="https://www.pinterest.com/" target="_blank" rel="noreferrer" aria-label="Pinterest">p</a></div></div><div><h3>Explorer</h3>{nav.slice(1, 5).map(([id, label]) => <button type="button" key={id} onClick={() => navigate(id)}>{label}</button>)}</div><div><h3>Contact</h3><a href="tel:+212524440088">+212 5 24 44 00 88</a><a href="mailto:bonjour@hotelstar.ma">bonjour@hotelstar.ma</a><span>12 Derb Sidi Ahmed, Médina<br />Marrakech 40000, Maroc</span></div><div className="footer-news"><h3>Un peu de Marrakech</h3><p>Recevez nos inspirations et nos offres privilégiées.</p><form onSubmit={(event) => { event.preventDefault(); setNotice('Merci pour votre inscription à la newsletter !'); event.currentTarget.reset() }}><label className="visually-hidden" htmlFor="newsletter">Votre adresse e-mail</label><input id="newsletter" type="email" placeholder="Votre e-mail" required /><button type="submit" aria-label="S’inscrire"><Icon name="arrow" /></button></form></div></div><div className="footer-bottom"><span>© {currentYear} HOTEL STAR · Tous droits réservés</span><button type="button" onClick={() => navigate('admin')}>{t.admin} <span>↗</span></button><span>Fait avec soin à Marrakech ✦</span></div></footer>}
    {lightbox && <div className="lightbox" role="dialog" aria-modal="true" aria-label={lightbox.title} onClick={() => setLightbox(null)}><button type="button" className="lightbox-close" onClick={() => setLightbox(null)} aria-label="Fermer"><Icon name="close" /></button><img src={imageUrl(lightbox.image, 1800)} alt={lightbox.title} /><div>{lightbox.title} <span>· {lightbox.category}</span></div></div>}
    {showAccount && <div className="modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowAccount(false) }}><section className="account-modal" role="dialog" aria-modal="true" aria-labelledby="account-title"><button type="button" className="modal-close" onClick={() => setShowAccount(false)} aria-label="Fermer"><Icon name="close" /></button><Logo /><div className="eyebrow">Votre espace voyageur</div><h2 id="account-title">{accountMode === 'login' ? 'Ravi de vous revoir.' : 'Bienvenue chez vous.'}</h2><form onSubmit={openAccount}>{accountMode === 'register' && <label className="form-control"><span>Nom complet</span><input name="name" required /></label>}<label className="form-control"><span>Adresse e-mail</span><input name="email" type="email" required /></label><label className="form-control"><span>Mot de passe</span><input name="password" type="password" minLength="6" required /></label><button className="button button-gold full-button" type="submit">{accountMode === 'login' ? 'Se connecter' : 'Créer mon compte'} <Icon name="arrow" /></button></form><button className="text-button account-switch" type="button" onClick={() => setAccountMode(accountMode === 'login' ? 'register' : 'login')}>{accountMode === 'login' ? 'Créer un compte' : 'J’ai déjà un compte'}</button><p className="demo-note">Démo locale : l’accès client est enregistré dans ce navigateur uniquement. N’utilisez pas de mot de passe réel.</p></section></div>}
    {notice && <div role="status" className="toast"><span>✦</span>{notice}<button type="button" aria-label="Fermer la notification" onClick={() => setNotice('')}><Icon name="close" /></button></div>}
  </div>
}

export default App
