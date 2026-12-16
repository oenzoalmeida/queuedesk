import { useCallback, useEffect, useRef, useState } from 'react'
import { api } from '../api/client'
import { subscribe, subscribeStatus } from '../ws'
import { useCallSound } from '../sound'
import type { TicketDTO } from '../types'
import { usePageTitle } from '../usePageTitle'

interface DisplayState {
  highlight: TicketDTO | null
  lastCalls: TicketDTO[]
  waiting: number
}

async function fetchState(): Promise<DisplayState> {
  return (await api.get<DisplayState>('/public/display')).data
}

export default function Display() {
  usePageTitle('Painel de chamadas')
  const [state, setState] = useState<DisplayState>({ highlight: null, lastCalls: [], waiting: 0 })
  const [connected, setConnected] = useState(false)
  const [lastUpdate, setLastUpdate] = useState<Date | null>(null)
  const lastCalledId = useRef<number | null>(null)
  const sound = useCallSound()

  const refresh = useCallback(async () => {
    try {
      setState(await fetchState())
      setLastUpdate(new Date())
    } catch {
      /* keeps last known state on TV */
    }
  }, [])

  useEffect(() => {
    refresh()
    const unsubStatus = subscribeStatus((wsStatus) => {
      const up = wsStatus === 'connected'
      setConnected(up)
      // Resync the snapshot whenever the socket (re)connects: while disconnected the
      // TV kept the last known state, so a fresh GET realigns it without duplicating
      // events (the GET is idempotent; only WS messages were at risk of being missed).
      if (up) void refresh()
    })
    const unsub = subscribe('/topic/display', (msg: { type: string; payload?: { ticket?: TicketDTO } }) => {
      if (['TICKET_CALLED', 'TICKET_RECALLED'].includes(msg.type) && msg.payload?.ticket) {
        const t = msg.payload.ticket
        if (t.id !== lastCalledId.current) {
          lastCalledId.current = t.id
          sound.play()
        }
        setState((prev) => ({
          highlight: t,
          lastCalls: [t, prev.highlight, ...prev.lastCalls]
            .filter((x): x is TicketDTO => !!x)
            .filter((x, i, arr) => arr.findIndex((y) => y.id === x.id) === i)
            .slice(0, 6),
          waiting: prev.waiting,
        }))
      }
      void refresh()
    })
    return () => {
      unsub()
      unsubStatus()
    }
  }, [refresh, sound])

  return (
    <div className="display-page">
      <header className="display-top">
        <span className="brand-mini">QueueDesk</span>
        <span className="display-top-right">
          {!sound.enabled && (
            <button className="sound-btn" onClick={sound.enable} title="Ativar som de chamada">
              🔇 Ativar som
            </button>
          )}
          <span className="ws-status">
            {!connected && <span className="ws-off">Sem conexão · </span>}
            {lastUpdate && (
              <span className="ws-last">
                Atualizado {lastUpdate.toLocaleTimeString('pt-BR')}
              </span>
            )}
            <span
              className={`ws-dot ${connected ? 'on' : ''}`}
              role="status"
              aria-label={connected ? 'Tempo real ativo' : 'Reconectando ao tempo real'}
              title={connected ? 'Tempo real ativo' : 'Reconectando…'}
            />
          </span>
        </span>
      </header>

      <section className="display-highlight">
        {state.highlight ? (
          <div className="display-call" key={`${state.highlight.id}-${state.highlight.calledAt}`}>
            <div className="display-code">{state.highlight.displayCode}</div>
            <div className="display-counter">{state.highlight.counterName ?? '—'}</div>
          </div>
        ) : (
          <div className="display-idle">
            <div className="display-code muted">—</div>
            <p>Aguardando chamadas · {state.waiting} na fila</p>
          </div>
        )}
      </section>

      <section className="display-history">
        <h3>Últimas chamadas</h3>
        {state.lastCalls.length === 0 ? (
          <p className="empty">Nenhuma chamada ainda.</p>
        ) : (
          <ul>
            {state.lastCalls.slice(0, 5).map((t) => (
              <li key={t.id}>
                <span className="mono">{t.displayCode}</span>
                <span className="display-hist-counter">{t.counterName ?? '—'}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
