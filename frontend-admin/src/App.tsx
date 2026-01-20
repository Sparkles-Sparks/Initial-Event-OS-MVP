import React, { useEffect, useState } from 'react';
import {
  getBadge,
  getEventSummary,
  getSessions,
  getRooms,
  getTicketTypes,
  createTicketType,
  createRoom,
  createSession,
  getHotels,
  createHotel,
  createHotelRoomType,
  getIntegrationEvents,
  ackIntegrationEvent,
  failIntegrationEvent,
  login,
  setAuthToken,
} from './api';

type User = {
  id: string;
  name: string;
  email: string;
  role: string;
};

type View = 'login' | 'dashboard' | 'ticketTypes' | 'sessions' | 'hotels' | 'integration' | 'checkin';

export default function App() {
  const [view, setView] = useState<View>('login');
  const [user, setUser] = useState<User | null>(null);

  if (!user) {
    return (
      <LoginView
        onLoggedIn={(token, loggedInUser) => {
          setAuthToken(token);
          setUser(loggedInUser);
          setView('dashboard');
        }}
      />
    );
  }

  return (
    <div className="app-shell">
      <aside className="app-sidebar">
        <h1>Event OS Admin</h1>
        <nav className="app-nav">
          <button
            className={view === 'dashboard' ? 'active' : ''}
            onClick={() => setView('dashboard')}
          >
            Dashboard
          </button>
          <button
            className={view === 'ticketTypes' ? 'active' : ''}
            onClick={() => setView('ticketTypes')}
          >
            Ticket-Typen
          </button>
          <button
            className={view === 'sessions' ? 'active' : ''}
            onClick={() => setView('sessions')}
          >
            Sessions
          </button>
          <button
            className={view === 'hotels' ? 'active' : ''}
            onClick={() => setView('hotels')}
          >
            Hotels
          </button>
          <button
            className={view === 'integration' ? 'active' : ''}
            onClick={() => setView('integration')}
          >
            Integrationen
          </button>
          <button
            className={view === 'checkin' ? 'active' : ''}
            onClick={() => setView('checkin')}
          >
            Check-in Vorschau
          </button>
        </nav>
      </aside>
      <main className="app-content">
        {view === 'dashboard' && <DashboardView />}
        {view === 'ticketTypes' && <TicketTypesView />}
        {view === 'sessions' && <SessionsView />}
        {view === 'hotels' && <HotelsView />}
        {view === 'integration' && <IntegrationEventsView />}
        {view === 'checkin' && <CheckinPreviewView />}
      </main>
    </div>
  );
}

function DashboardView() {
  const [data, setData] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getEventSummary()
      .then(setData)
      .catch((err) => setError(err.message));
  }, []);

  return (
    <div className="card">
      <h2>Event-Übersicht</h2>
      {error && <p>Fehler: {error}</p>}
      {!data && !error && <p>Lade Daten...</p>}
      {data && (
        <div>
          <p>
            <strong>Event:</strong> {data.event.name} ({data.event.status})
          </p>
          <p>
            <strong>Tickets:</strong> {data.tickets.confirmed} bestätigt,{' '}
            {data.tickets.checkedIn} eingecheckt, {data.tickets.cancelled} storniert
          </p>
          <p>
            <strong>Umsatz:</strong> {(data.revenue.totalCents / 100).toFixed(2)}{' '}
            €
          </p>
        </div>
      )}
    </div>
  );
}

function TicketTypesView() {
  const [data, setData] = useState<any[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [priceCents, setPriceCents] = useState('');
  const [capacity, setCapacity] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const load = () => {
    getTicketTypes()
      .then((res: any) => setData(Array.isArray(res) ? res : []))
      .catch((err) => setError(err.message));
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async () => {
    setSaveError(null);
    setSaving(true);
    try {
      await createTicketType({
        name: name.trim(),
        priceCents: Number(priceCents),
        capacity: capacity ? Number(capacity) : null,
        isActive,
      });
      setName('');
      setPriceCents('');
      setCapacity('');
      await load();
    } catch (err: any) {
      setSaveError(err.message ?? 'Anlegen fehlgeschlagen');
    } finally {
      setSaving(false);
    }
  };

  const canSave =
    name.trim().length > 0 &&
    priceCents.trim().length > 0 &&
    !Number.isNaN(Number(priceCents));

  return (
    <div className="card">
      <h2>Ticket-Typen</h2>
      {error && <p>Fehler: {error}</p>}
      {!data && !error && <p>Lade Daten...</p>}
      {data && (
        <>
          {Array.isArray(data) && data.length > 0 && (
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Preis (Cent)</th>
                  <th>Kapazität</th>
                  <th>Aktiv</th>
                </tr>
              </thead>
              <tbody>
                {data.map((t: any) => (
                  <tr key={t.id}>
                    <td>{t.name}</td>
                    <td>{t.priceCents}</td>
                    <td>{t.capacity}</td>
                    <td>{t.isActive ? 'Ja' : 'Nein'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <h3 style={{ marginTop: '1rem' }}>Neuen Ticket-Typ anlegen</h3>
          {saveError && <p>Fehler: {saveError}</p>}
          <div className="input-row">
            <input
              placeholder="Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
            <input
              placeholder="Preis (Cent)"
              value={priceCents}
              onChange={(e) => setPriceCents(e.target.value)}
            />
            <input
              placeholder="Kapazität (optional)"
              value={capacity}
              onChange={(e) => setCapacity(e.target.value)}
            />
          </div>
          <div className="input-row">
            <label>
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />{' '}
              Aktiv
            </label>
            <button
              className="primary"
              disabled={!canSave || saving}
              onClick={handleCreate}
            >
              {saving ? 'Speichere...' : 'Anlegen'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function SessionsView() {
  const [sessions, setSessions] = useState<any[] | null>(null);
  const [rooms, setRooms] = useState<any[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [roomName, setRoomName] = useState('');
  const [roomLocation, setRoomLocation] = useState('');
  const [roomCapacity, setRoomCapacity] = useState('');
  const [savingRoom, setSavingRoom] = useState(false);
  const [roomError, setRoomError] = useState<string | null>(null);

  const [sessionTitle, setSessionTitle] = useState('');
  const [sessionDescription, setSessionDescription] = useState('');
  const [sessionStart, setSessionStart] = useState('');
  const [sessionEnd, setSessionEnd] = useState('');
  const [sessionRoomId, setSessionRoomId] = useState('');
  const [sessionCapacity, setSessionCapacity] = useState('');
  const [savingSession, setSavingSession] = useState(false);
  const [sessionError, setSessionError] = useState<string | null>(null);

  const load = () => {
    setError(null);
    Promise.all([getSessions(), getRooms()])
      .then(([s, r]) => {
        setSessions(Array.isArray(s) ? s : []);
        setRooms(Array.isArray(r) ? r : []);
      })
      .catch((err) => setError(err.message));
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreateRoom = async () => {
    setRoomError(null);
    setSavingRoom(true);
    try {
      await createRoom({
        name: roomName.trim(),
        location: roomLocation.trim() || null,
        capacity: Number(roomCapacity) || 0,
      });
      setRoomName('');
      setRoomLocation('');
      setRoomCapacity('');
      await load();
    } catch (err: any) {
      setRoomError(err.message ?? 'Raum anlegen fehlgeschlagen');
    } finally {
      setSavingRoom(false);
    }
  };

  const handleCreateSession = async () => {
    setSessionError(null);
    setSavingSession(true);
    try {
      await createSession({
        title: sessionTitle.trim(),
        description: sessionDescription.trim() || null,
        startTime: sessionStart,
        endTime: sessionEnd,
        roomId: sessionRoomId || null,
        capacity: sessionCapacity ? Number(sessionCapacity) : null,
      });
      setSessionTitle('');
      setSessionDescription('');
      setSessionStart('');
      setSessionEnd('');
      setSessionRoomId('');
      setSessionCapacity('');
      await load();
    } catch (err: any) {
      setSessionError(err.message ?? 'Session anlegen fehlgeschlagen');
    } finally {
      setSavingSession(false);
    }
  };

  const canCreateRoom = roomName.trim().length > 0 && !Number.isNaN(Number(roomCapacity));
  const canCreateSession =
    sessionTitle.trim().length > 0 &&
    sessionStart &&
    sessionEnd &&
    new Date(sessionEnd) > new Date(sessionStart);

  return (
    <div className="card">
      <h2>Sessions</h2>
      {error && <p>Fehler: {error}</p>}
      {!sessions && !error && <p>Lade Daten...</p>}
      {sessions && Array.isArray(sessions) && (
        <table className="table">
          <thead>
            <tr>
              <th>Titel</th>
              <th>Raum</th>
              <th>Start</th>
              <th>Ende</th>
            </tr>
          </thead>
          <tbody>
            {sessions.map((s: any) => (
              <tr key={s.id}>
                <td>{s.title}</td>
                <td>{s.room ? s.room.name : '-'}</td>
                <td>{new Date(s.startTime).toLocaleString()}</td>
                <td>{new Date(s.endTime).toLocaleString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <h3 style={{ marginTop: '1rem' }}>Neuen Raum anlegen</h3>
      {roomError && <p>Fehler: {roomError}</p>}
      <div className="input-row">
        <input
          placeholder="Name"
          value={roomName}
          onChange={(e) => setRoomName(e.target.value)}
        />
        <input
          placeholder="Location (optional)"
          value={roomLocation}
          onChange={(e) => setRoomLocation(e.target.value)}
        />
        <input
          placeholder="Kapazität"
          value={roomCapacity}
          onChange={(e) => setRoomCapacity(e.target.value)}
        />
      </div>
      <div className="input-row">
        <button
          className="primary"
          disabled={!canCreateRoom || savingRoom}
          onClick={handleCreateRoom}
        >
          {savingRoom ? 'Speichere...' : 'Raum anlegen'}
        </button>
      </div>
      <h3 style={{ marginTop: '1rem' }}>Neue Session anlegen</h3>
      {sessionError && <p>Fehler: {sessionError}</p>}
      <div className="input-row">
        <input
          placeholder="Titel"
          value={sessionTitle}
          onChange={(e) => setSessionTitle(e.target.value)}
        />
        <input
          placeholder="Beschreibung (optional)"
          value={sessionDescription}
          onChange={(e) => setSessionDescription(e.target.value)}
        />
      </div>
      <div className="input-row">
        <input
          type="datetime-local"
          placeholder="Start"
          value={sessionStart}
          onChange={(e) => setSessionStart(e.target.value)}
        />
        <input
          type="datetime-local"
          placeholder="Ende"
          value={sessionEnd}
          onChange={(e) => setSessionEnd(e.target.value)}
        />
      </div>
      <div className="input-row">
        <select
          value={sessionRoomId}
          onChange={(e) => setSessionRoomId(e.target.value)}
        >
          <option value="">Ohne Raum</option>
          {rooms &&
            rooms.map((r: any) => (
              <option key={r.id} value={r.id}>
                {r.name}
              </option>
            ))}
        </select>
        <input
          placeholder="Session-Kapazität (optional)"
          value={sessionCapacity}
          onChange={(e) => setSessionCapacity(e.target.value)}
        />
      </div>
      <div className="input-row">
        <button
          className="primary"
          disabled={!canCreateSession || savingSession}
          onClick={handleCreateSession}
        >
          {savingSession ? 'Speichere...' : 'Session anlegen'}
        </button>
      </div>
    </div>
  );
}

function HotelsView() {
  const [hotels, setHotels] = useState<any[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [hotelName, setHotelName] = useState('');
  const [hotelAddress, setHotelAddress] = useState('');
  const [hotelCity, setHotelCity] = useState('');
  const [hotelNotes, setHotelNotes] = useState('');
  const [savingHotel, setSavingHotel] = useState(false);
  const [hotelError, setHotelError] = useState<string | null>(null);

  const [roomHotelId, setRoomHotelId] = useState('');
  const [roomTypeName, setRoomTypeName] = useState('');
  const [roomTotal, setRoomTotal] = useState('');
  const [roomMaxGuests, setRoomMaxGuests] = useState('');
  const [roomPrice, setRoomPrice] = useState('');
  const [roomActive, setRoomActive] = useState(true);
  const [savingRoomType, setSavingRoomType] = useState(false);
  const [roomTypeError, setRoomTypeError] = useState<string | null>(null);

  const load = () => {
    setError(null);
    getHotels()
      .then((res: any) => setHotels(Array.isArray(res) ? res : []))
      .catch((err) => setError(err.message));
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreateHotel = async () => {
    setHotelError(null);
    setSavingHotel(true);
    try {
      await createHotel({
        name: hotelName.trim(),
        addressLine1: hotelAddress.trim() || null,
        city: hotelCity.trim() || null,
        notes: hotelNotes.trim() || null,
      });
      setHotelName('');
      setHotelAddress('');
      setHotelCity('');
      setHotelNotes('');
      await load();
    } catch (err: any) {
      setHotelError(err.message ?? 'Hotel anlegen fehlgeschlagen');
    } finally {
      setSavingHotel(false);
    }
  };

  const handleCreateRoomType = async () => {
    setRoomTypeError(null);
    setSavingRoomType(true);
    try {
      await createHotelRoomType({
        hotelId: roomHotelId,
        name: roomTypeName.trim(),
        totalRooms: Number(roomTotal) || 0,
        maxGuests: Number(roomMaxGuests) || 1,
        pricePerNightCents: Number(roomPrice) || 0,
        isActive: roomActive,
      });
      setRoomHotelId('');
      setRoomTypeName('');
      setRoomTotal('');
      setRoomMaxGuests('');
      setRoomPrice('');
      await load();
    } catch (err: any) {
      setRoomTypeError(err.message ?? 'Zimmer-Typ anlegen fehlgeschlagen');
    } finally {
      setSavingRoomType(false);
    }
  };

  const canCreateHotel = hotelName.trim().length > 0;
  const canCreateRoomType =
    roomHotelId &&
    roomTypeName.trim().length > 0 &&
    !Number.isNaN(Number(roomTotal)) &&
    !Number.isNaN(Number(roomMaxGuests)) &&
    !Number.isNaN(Number(roomPrice));

  return (
    <div className="card">
      <h2>Hotels</h2>
      {error && <p>Fehler: {error}</p>}
      {!hotels && !error && <p>Lade Daten...</p>}
      {hotels && (
        <>
          {hotels.length > 0 && (
            <table className="table">
              <thead>
                <tr>
                  <th>Hotel</th>
                  <th>Stadt</th>
                  <th>Zimmer-Typen</th>
                </tr>
              </thead>
              <tbody>
                {hotels.map((h: any) => (
                  <tr key={h.id}>
                    <td>{h.name}</td>
                    <td>{h.city || '-'}</td>
                    <td>
                      {Array.isArray(h.roomTypes) && h.roomTypes.length > 0 ? (
                        <ul>
                          {h.roomTypes.map((rt: any) => (
                            <li key={rt.id}>
                              {rt.name} – {rt.totalRooms} Zimmer, max {rt.maxGuests} Gäste,{' '}
                              Preis/Nacht: {rt.pricePerNightCents} Cent
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <span>Keine Zimmer-Typen</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
          <h3 style={{ marginTop: '1rem' }}>Neues Hotel anlegen</h3>
          {hotelError && <p>Fehler: {hotelError}</p>}
          <div className="input-row">
            <input
              placeholder="Name"
              value={hotelName}
              onChange={(e) => setHotelName(e.target.value)}
            />
            <input
              placeholder="Adresse (optional)"
              value={hotelAddress}
              onChange={(e) => setHotelAddress(e.target.value)}
            />
            <input
              placeholder="Stadt (optional)"
              value={hotelCity}
              onChange={(e) => setHotelCity(e.target.value)}
            />
          </div>
          <div className="input-row">
            <input
              placeholder="Notiz (optional)"
              value={hotelNotes}
              onChange={(e) => setHotelNotes(e.target.value)}
            />
            <button
              className="primary"
              disabled={!canCreateHotel || savingHotel}
              onClick={handleCreateHotel}
            >
              {savingHotel ? 'Speichere...' : 'Hotel anlegen'}
            </button>
          </div>
          <h3 style={{ marginTop: '1rem' }}>Neuen Zimmer-Typ anlegen</h3>
          {roomTypeError && <p>Fehler: {roomTypeError}</p>}
          <div className="input-row">
            <select
              value={roomHotelId}
              onChange={(e) => setRoomHotelId(e.target.value)}
            >
              <option value="">Hotel auswählen</option>
              {hotels.map((h: any) => (
                <option key={h.id} value={h.id}>
                  {h.name}
                </option>
              ))}
            </select>
            <input
              placeholder="Zimmer-Typ Name"
              value={roomTypeName}
              onChange={(e) => setRoomTypeName(e.target.value)}
            />
          </div>
          <div className="input-row">
            <input
              placeholder="Anzahl Zimmer"
              value={roomTotal}
              onChange={(e) => setRoomTotal(e.target.value)}
            />
            <input
              placeholder="max. Gäste"
              value={roomMaxGuests}
              onChange={(e) => setRoomMaxGuests(e.target.value)}
            />
            <input
              placeholder="Preis/Nacht (Cent)"
              value={roomPrice}
              onChange={(e) => setRoomPrice(e.target.value)}
            />
          </div>
          <div className="input-row">
            <label>
              <input
                type="checkbox"
                checked={roomActive}
                onChange={(e) => setRoomActive(e.target.checked)}
              />{' '}
              Aktiv
            </label>
            <button
              className="primary"
              disabled={!canCreateRoomType || savingRoomType}
              onClick={handleCreateRoomType}
            >
              {savingRoomType ? 'Speichere...' : 'Zimmer-Typ anlegen'}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

function CheckinPreviewView() {
  const [ticketId, setTicketId] = useState('');
  const [result, setResult] = useState<any | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleLoad = async () => {
    setError(null);
    setResult(null);
    try {
      const data = await getBadge(ticketId.trim());
      setResult(data);
    } catch (e: any) {
      setError(e.message);
    }
  };

  return (
    <div className="card">
      <h2>Check-in Vorschau / Badge-Daten</h2>
      <div className="input-row">
        <input
          placeholder="Ticket-ID"
          value={ticketId}
          onChange={(e) => setTicketId(e.target.value)}
        />
        <button onClick={handleLoad} disabled={!ticketId.trim()}>
          Laden
        </button>
      </div>
      {error && <p>Fehler: {error}</p>}
      {result && <pre>{JSON.stringify(result, null, 2)}</pre>}
    </div>
  );
}

type LoginViewProps = {
  onLoggedIn: (token: string, user: User) => void;
};

function LoginView({ onLoggedIn }: LoginViewProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res: any = await login(email.trim(), password);
      onLoggedIn(res.accessToken, res.user);
    } catch (err: any) {
      setError(err.message ?? 'Login fehlgeschlagen');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app-shell">
      <main className="app-content">
        <div className="card">
          <h2>Login</h2>
          {error && <p>Fehler: {error}</p>}
          <form onSubmit={handleSubmit}>
            <div className="input-row">
              <input
                type="email"
                placeholder="E-Mail"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="input-row">
              <input
                type="password"
                placeholder="Passwort"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            <button className="primary" type="submit" disabled={loading || !email || !password}>
              {loading ? 'Anmeldung...' : 'Login'}
            </button>
          </form>
        </div>
      </main>
    </div>
  );
}