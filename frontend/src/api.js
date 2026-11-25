export async function fetchJson(path) {
  const response = await fetch(`/api${path}`)
  const body = await response.json()

  if (!response.ok) {
    throw new Error(body.error?.message || '请求失败')
  }

  return body
}
