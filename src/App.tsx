import { useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import PaymentForm from './components/PaymentForm'
import TestCardsPanel from './components/TestCardsPanel'
import PagoPage from './pages/PagoPage'
import { createTransaction } from './services/transaction'
import './App.css'

function postToWebPay(url: string, token: string) {
  const form = document.createElement('form')
  form.method = 'POST'
  form.action = url
  form.style.display = 'none'

  const input = document.createElement('input')
  input.type = 'hidden'
  input.name = 'token_ws'
  input.value = token
  form.appendChild(input)

  document.body.appendChild(form)
  form.submit()
}

function Home() {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (amount: number) => {
    setLoading(true)
    setError(null)
    try {
      const { token, url } = await createTransaction(amount)
      postToWebPay(url, token)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error inesperado')
      setLoading(false)
    }
  }

  return (
    <main className="page">
      <section className="card">
        <h1>
          Integración de <span translate="no">WebPay</span>
        </h1>
        <p className="lead">
          Ingresa un monto y te redirigirás a <span translate="no">WebPay</span>{' '}
          para completar la transacción.
        </p>

        <PaymentForm onSubmit={handleSubmit} loading={loading} error={error} />
      </section>

      <TestCardsPanel />
    </main>
  )
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/pago" element={<PagoPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default App
