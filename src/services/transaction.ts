export interface TransactionResponse {
  token: string
  url: string
}

export interface TransactionResult {
  status: string
  amount: number
  authorization_code?: string
  card_detail?: { card_number?: string }
}

export async function createTransaction(amount: number): Promise<TransactionResponse> {
  const res = await fetch('/api/transactions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ amount }),
  })

  if (!res.ok) {
    throw new Error(`Error ${res.status}: no se pudo crear la transacción`)
  }

  return res.json()
}

export async function confirmTransaction(tokenWs: string): Promise<TransactionResult> {
  const res = await fetch(`/api/pago?token_ws=${encodeURIComponent(tokenWs)}`)

  if (!res.ok) {
    throw new Error(`Error ${res.status}: no se pudo confirmar la transacción`)
  }

  return res.json()
}
