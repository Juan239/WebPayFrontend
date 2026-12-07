import { useEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { confirmTransaction, type TransactionResult } from '../services/transaction'

type State =
  | { kind: 'loading' }
  | { kind: 'success'; result: TransactionResult }
  | { kind: 'failed'; result: TransactionResult }
  | { kind: 'cancelled' }
  | { kind: 'error'; message: string }

const formatAmount = (amount: number) =>
  new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP' }).format(amount)

function PagoPage() {
  const [params] = useSearchParams()
  const tokenWs = params.get('token_ws')
  const cancelled = !tokenWs && (params.has('TBK_TOKEN') || params.has('TBK_ORDEN_COMPRA'))

  const [state, setState] = useState<State>(() => {
    if (cancelled) return { kind: 'cancelled' }
    if (!tokenWs) {
      return { kind: 'error', message: 'No se recibió un token de transacción válido.' }
    }
    return { kind: 'loading' }
  })
  const started = useRef(false)

  useEffect(() => {
    if (!tokenWs || started.current) return
    started.current = true

    confirmTransaction(tokenWs)
      .then((result) =>
        setState(
          result.status === 'AUTHORIZED' && result.response_code === 0
            ? { kind: 'success', result }
            : { kind: 'failed', result },
        ),
      )
      .catch((err) =>
        setState({
          kind: 'error',
          message: err instanceof Error ? err.message : 'Error inesperado',
        }),
      )
  }, [tokenWs])

  const card = (result: TransactionResult) =>
    result.card_detail?.card_number ? `•••• ${result.card_detail.card_number}` : '—'

  return (
    <main className="page">
      <section className="card">
        <span className="brand">WebPay</span>

        {state.kind === 'loading' && (
          <>
            <h1>Confirmando pago</h1>
            <p className="lead">Estamos validando tu transacción con WebPay…</p>
            <div className="progress" aria-hidden="true">
              <span className="spinner" />
            </div>
          </>
        )}

        {state.kind === 'cancelled' && (
          <>
            <h1>Pago anulado</h1>
            <p className="lead">
              Cancelaste la transacción en WebPay. No se realizó ningún cargo.
            </p>
          </>
        )}

        {state.kind === 'error' && (
          <>
            <h1>No pudimos confirmar</h1>
            <p className="error" role="alert">
              {state.message}
            </p>
          </>
        )}

        {(state.kind === 'success' || state.kind === 'failed') && (
          <>
            <h1>{state.kind === 'success' ? 'Pago exitoso' : 'Pago rechazado'}</h1>
            <p className="lead">
              {state.kind === 'success'
                ? 'Tu compra fue confirmada correctamente.'
                : 'La transacción fue rechazada por WebPay.'}
            </p>
            <dl className="result">
              {state.result.buy_order && (
                <div>
                  <dt>Orden de compra</dt>
                  <dd>{state.result.buy_order}</dd>
                </div>
              )}
              <div>
                <dt>Monto</dt>
                <dd>{formatAmount(state.result.amount)}</dd>
              </div>
              <div>
                <dt>Código de autorización</dt>
                <dd>{state.result.authorization_code || '—'}</dd>
              </div>
              <div>
                <dt>Tarjeta</dt>
                <dd>{card(state.result)}</dd>
              </div>
            </dl>
          </>
        )}

        <Link className="back" to="/">
          Volver al inicio
        </Link>
      </section>
    </main>
  )
}

export default PagoPage
