import { useEffect, useRef, useState } from 'react'

interface TestCard {
  id: string
  type: string
  number: string
  cvv?: string
  expiry?: string
  outcome: 'approved' | 'rejected'
  resultNote?: string
}

const TEST_CARDS: TestCard[] = [
  {
    id: 'visa',
    type: 'VISA',
    number: '4051 8856 0044 6623',
    cvv: '123',
    expiry: 'cualquier fecha de expiración',
    outcome: 'approved',
  },
  {
    id: 'amex',
    type: 'AMEX',
    number: '3700 0000 0002 032',
    cvv: '1234',
    expiry: 'cualquier fecha de expiración',
    outcome: 'approved',
  },
  {
    id: 'mastercard',
    type: 'MASTERCARD',
    number: '5186 0595 5959 0568',
    cvv: '123',
    expiry: 'cualquier fecha de expiración',
    outcome: 'rejected',
  },
  {
    id: 'redcompra-1',
    type: 'Redcompra',
    number: '4051 8842 3993 7763',
    outcome: 'approved',
    resultNote: '(para operaciones que permiten débito Redcompra)',
  },
  {
    id: 'redcompra-2',
    type: 'Redcompra',
    number: '4511 3466 6003 7060',
    outcome: 'approved',
    resultNote: '(para operaciones que permiten débito Redcompra)',
  },
  {
    id: 'redcompra-3',
    type: 'Redcompra',
    number: '5186 0085 4123 3829',
    outcome: 'rejected',
    resultNote: '(para operaciones que permiten débito Redcompra)',
  },
  {
    id: 'prepago-visa',
    type: 'Prepago VISA',
    number: '4051 8860 0005 6590',
    cvv: '123',
    expiry: 'cualquier fecha de expiración',
    outcome: 'approved',
  },
  {
    id: 'prepago-mastercard',
    type: 'Prepago MASTERCARD',
    number: '5186 1741 1062 9480',
    cvv: '123',
    expiry: 'cualquier fecha de expiración',
    outcome: 'rejected',
  },
]

async function copyText(value: string): Promise<boolean> {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value)
      return true
    } catch {
      // Fallback below
    }
  }

  try {
    const textarea = document.createElement('textarea')
    textarea.value = value
    textarea.setAttribute('readonly', '')
    textarea.style.position = 'fixed'
    textarea.style.opacity = '0'
    document.body.appendChild(textarea)
    textarea.select()
    const copied = document.execCommand('copy')
    document.body.removeChild(textarea)
    return copied
  } catch {
    return false
  }
}

function CardIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="2" y="5" width="20" height="14" rx="2.5" />
      <line x1="2" y1="10" x2="22" y2="10" />
      <line x1="6" y1="15" x2="10" y2="15" />
    </svg>
  )
}

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <line x1="18" y1="6" x2="6" y2="18" />
      <line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  )
}

function CopyIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  )
}

function TestCardsPanel() {
  const [open, setOpen] = useState(false)
  const [copiedId, setCopiedId] = useState<string | null>(null)
  const [announcement, setAnnouncement] = useState('')
  const timeoutRef = useRef<number | null>(null)
  const triggerRef = useRef<HTMLButtonElement | null>(null)
  const closeButtonRef = useRef<HTMLButtonElement | null>(null)
  const wasOpenRef = useRef(false)

  useEffect(() => {
    return () => {
      if (timeoutRef.current !== null) {
        window.clearTimeout(timeoutRef.current)
      }
    }
  }, [])

  useEffect(() => {
    if (open) {
      closeButtonRef.current?.focus()
      const handleKeyDown = (event: KeyboardEvent) => {
        if (event.key === 'Escape') {
          setOpen(false)
        }
      }
      window.addEventListener('keydown', handleKeyDown)
      wasOpenRef.current = true
      return () => {
        window.removeEventListener('keydown', handleKeyDown)
      }
    }

    if (wasOpenRef.current) {
      triggerRef.current?.focus()
      wasOpenRef.current = false
    }
  }, [open])

  const handleCopy = async (card: TestCard) => {
    const cleanNumber = card.number.replace(/\s+/g, '')
    const ok = await copyText(cleanNumber)
    if (!ok) return

    setCopiedId(card.id)
    setAnnouncement(`Número de tarjeta ${card.type} copiado al portapapeles.`)
    if (timeoutRef.current !== null) {
      window.clearTimeout(timeoutRef.current)
    }
    timeoutRef.current = window.setTimeout(() => {
      setCopiedId(null)
      setAnnouncement('')
    }, 1800)
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className="cards-trigger"
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? 'Cerrar tarjetas de prueba' : 'Abrir tarjetas de prueba'}
        aria-expanded={open}
        aria-controls="test-cards-drawer"
        title="Tarjetas de prueba"
      >
        <CardIcon />
      </button>

      <div
        className={`drawer-backdrop ${open ? 'drawer-backdrop--open' : ''}`}
        onClick={() => setOpen(false)}
        aria-hidden="true"
      />

      <aside
        id="test-cards-drawer"
        className={`test-cards-drawer ${open ? 'test-cards-drawer--open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="test-cards-title"
        aria-hidden={!open}
        inert={!open}
      >
        <div className="test-cards__header">
          <div className="test-cards__header-text">
            <h2 id="test-cards-title">Tarjetas de prueba</h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className="drawer-close-btn"
            onClick={() => setOpen(false)}
            aria-label="Cerrar panel de tarjetas de prueba"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="test-cards__body">
          <ul className="test-cards__list">
            {TEST_CARDS.map((card) => {
              const isCopied = copiedId === card.id
              const isApproved = card.outcome === 'approved'

              return (
                <li key={card.id} className="test-card-item">
                  <div className="test-card-item__top">
                    <span className="test-card-item__type" translate="no">
                      {card.type}
                    </span>
                    <span
                      className={`test-card-item__badge test-card-item__badge--${card.outcome}`}
                    >
                      {isApproved ? 'Aprobada' : 'Rechazada'}
                    </span>
                  </div>

                  <div className="test-card-item__number-row">
                    <code className="test-card-item__number" translate="no">
                      {card.number}
                    </code>
                    <button
                      type="button"
                      className={`copy-btn ${isCopied ? 'copy-btn--copied' : ''}`}
                      onClick={() => handleCopy(card)}
                      aria-label={
                        isCopied
                          ? `Número de ${card.type} copiado`
                          : `Copiar número de ${card.type}`
                      }
                    >
                      {isCopied ? <CheckIcon /> : <CopyIcon />}
                      <span>{isCopied ? 'Copiado' : 'Copiar'}</span>
                    </button>
                  </div>

                  {(card.cvv || card.expiry) && (
                    <p className="test-card-item__meta">
                      {card.cvv && (
                        <span>
                          <span translate="no">CVV</span> {card.cvv}
                        </span>
                      )}
                      {card.cvv && card.expiry && (
                        <span className="test-card-item__dot" aria-hidden="true">
                          ·
                        </span>
                      )}
                      {card.expiry && <span>{card.expiry}</span>}
                    </p>
                  )}

                  <p className="test-card-item__result">
                    Genera transacciones{' '}
                    <strong>{isApproved ? 'aprobadas' : 'rechazadas'}</strong>
                    {card.resultNote ? ` ${card.resultNote}` : '.'}
                  </p>
                </li>
              )
            })}
          </ul>

          <div className="test-cards__auth-note">
            <p>
              Cuando aparece un formulario de autenticación con RUT y clave, se
              debe usar el RUT <strong translate="no">11.111.111-1</strong> y la
              clave <strong translate="no">123</strong>.
            </p>
          </div>
        </div>

        <span className="sr-only" aria-live="polite">
          {announcement}
        </span>
      </aside>
    </>
  )
}

export default TestCardsPanel
