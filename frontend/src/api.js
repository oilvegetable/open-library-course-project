export async function fetchJson(path, { method = 'GET', body, signal } = {}) {
  let response
  try {
    response = await fetch(`/api${path}`, {
      method,
      signal,
      ...(body === undefined ? {} : {
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      }),
    })
  } catch (error) {
    if (signal?.aborted) throw error
    throw new Error('无法连接服务器，请稍后重试。')
  }

  if (!response.ok) {
    const result = await response.json().catch(() => null)
    throw new Error(result?.error?.message || '请求失败，请稍后重试。')
  }

  if (response.status !== 204) return response.json()
}
