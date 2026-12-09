import { useState } from 'react'

interface PaymentFormProps {
  onSubmit: (amount: number) => void
  loading: boolean
  error: string | null
}

function PaymentForm({ onSubmit, loading, error }: PaymentFormProps) {
  const [amount, setAmount] = useState('')

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault()
    const value = Number(amount)
    if (!amount || Number.isNaN(value) || value <= 0) return
    onSubmit(value)
  }

  return (
    <form onSubmit={handleSubmit}>
      <div className="field">
        <label htmlFor="amount">Monto a pagar</label>
        <div className="amount">
          <span aria-hidden="true">$</span>
          <input
            id="amount"
            name="amount"
            type="number"
            inputMode="numeric"
            min="1"
            step="1"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            placeholder="10000…"
            autoComplete="off"
            spellCheck={false}
            required
            disabled={loading}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'payment-error' : undefined}
          />
        </div>
      </div>

      <button type="submit" disabled={loading} aria-busy={loading}>
        {loading ? (
          <>
            <span className="spinner" aria-hidden="true" />
            Procesando…
          </>
        ) : (
          'Pagar'
        )}
      </button>

      {error && (
        <p className="error" id="payment-error" role="alert">
          {error}
        </p>
      )}
    </form>
  )
}

export default PaymentForm
