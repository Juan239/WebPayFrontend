const API_BASE_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/+$/, '')

export interface TransactionResponse {
  token: string
  url: string
}

export interface TransactionResult {
  status: string
  amount: number
  response_code?: number
  buy_order?: string
  transaction_date?: string
  authorization_code?: string
  payment_type_code?: string
  installments_number?: number
  card_detail?: { card_number?: string }
}

async function getErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const body = (await res.json()) as { error?: string }
    if (body?.error) return body.error
  } catch {
    // Si la respuesta no es JSON válido, usamos el mensaje por defecto
  }
  return `Error ${res.status}: ${fallback}`
}

export async function createTransaction(amount: number): Promise<TransactionResponse> {
  const res = await fetch(`${API_BASE_URL}/api/transactions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ amount }),
  })

  if (!res.ok) {
    throw new Error(await getErrorMessage(res, 'no se pudo crear la transacción'))
  }

  return res.json()
}

export async function confirmTransaction(tokenWs: string): Promise<TransactionResult> {
  const res = await fetch(`${API_BASE_URL}/api/pago`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token_ws: tokenWs }),
  })

  if (!res.ok) {
    throw new Error(await getErrorMessage(res, 'no se pudo confirmar la transacción'))
  }

  return res.json()
}
