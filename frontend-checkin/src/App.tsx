import React, { useState } from 'react';
import { checkinTicket, getBadge } from './api';

export default function App() {
  const [ticketId, setTicketId] = useState('');
  const [status, setStatus] = useState<'idle' | 'ok' | 'warn' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [badgeData, setBadgeData] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);

  const handleCheckin = async () => {
    const id = ticketId.trim();
    if (!id) return;

    setLoading(true);
    setStatus('idle');
    setMessage('');
    setBadgeData(null);

    try {
      const data = await checkinTicket(id);
      setBadgeData(data);

      if (data.flags?.isFirstCheckIn) {
        setStatus('ok');
        setMessage('Erster Check-in – Zutritt erlaubt');
      } else if (data.flags?.isRepeatedCheckIn) {
        setStatus('warn');
        setMessage('Ticket bereits eingecheckt – erneut erkannt');
      } else {
        setStatus('ok');
        setMessage('Check-in erfolgreich');
      }
    } catch (e: any) {
      setStatus('error');
      setMessage(e.message ?? 'Fehler beim Check-in');
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown: React.KeyboardEventHandler<HTMLInputElement> = (e) => {
    if (e.key === 'Enter') {
      handleCheckin();
    }
  };

  const participant = badgeData?.participant;
  const ticketType = badgeData?.ticketType;
  const event = badgeData?.event;

  return (
    <div className="app-shell">
      <main className="app-main">
        <div className="card">
          <h1>Check-in</h1>
          <p>Ticket-ID scannen oder eingeben und Enter drücken.</p>
          <div className="input-row">
            <input
              className="ticket-input"
              placeholder="Ticket-ID"
              value={ticketId}
              onChange={(e) => setTicketId(e.target.value)}
              onKeyDown={handleKeyDown}
            />
            <button
              className="primary"
              disabled={!ticketId.trim() || loading}
              onClick={handleCheckin}
            >
              {loading ? 'Bitte warten…' : 'Check-in'}
            </button>
          </div>

          {status !== 'idle' && (
            <div
              className={
                'status-banner ' +
                (status === 'ok'
                  ? 'status-ok'
                  : status === 'warn'
                  ? 'status-warn'
                  : 'status-error')
              }
            >
              {message}
            </div>
          )}

          {participant && (
            <div className="badge-grid">
              <div>
                <span className="label">Name</span>
                <span className="value">
                  {participant.firstName} {participant.lastName}
                </span>
              </div>
              <div>
                <span className="label">Firma</span>
                <span className="value">{participant.company || '-'}...</span>
              </div>
              <div>
                <span className="label">Ticket</span>
                <span className="value">{ticketType?.badgeLabel || ticketType?.name}</span>
              </div>
              <div>
                <span className="label">Rolle</span>
                <span className="value">{ticketType?.roleKey || '-'}</span>
              </div>
              <div>
                <span className="label">Event</span>
                <span className="value">{event?.name}</span>
              </div>
              <div>
                <span className="label">Zonen</span>
                <span className="value">
                  {Array.isArray(ticketType?.zoneKeys) && ticketType.zoneKeys.length > 0
                    ? ticketType.zoneKeys.join(', ')
                    : '-'}
                </span>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
