// This is a helper function to make authenticated API requests
export async function fetchWithAuth(
  url: string,
  options: RequestInit = {},
  token?: string       //centralized
) {
  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  }

  const response = await fetch(url, {
    ...options,
    headers,
  })

  return response
}

// Example usage in server actions:
// const session = await auth()
// const response = await fetchWithAuth(
//   'http://127.0.0.1:8000/api/leaves/',
//   { method: 'GET' },
//   session?.user?.accessToken
// )
