import { useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import PaymentForm from './components/PaymentForm'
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
        <span className="brand">WebPay</span>
        <h1>Pago seguro</h1>
        <p className="lead">
          Ingresa el monto y te redirigiremos a WebPay para completar la
          transacción.
        </p>

        <PaymentForm onSubmit={handleSubmit} loading={loading} error={error} />

        <p className="note">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <rect x="4" y="10" width="16" height="10" rx="2" />
            <path d="M8 10V7a4 4 0 0 1 8 0v3" />
          </svg>
          Conexión segura
        </p>
      </section>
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
