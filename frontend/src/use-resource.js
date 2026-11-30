import { ref, shallowRef, toValue, watch } from 'vue'
import { fetchJson } from './api.js'

export function useResource(path) {
  const data = shallowRef(null)
  const error = shallowRef(null)
  const loading = ref(true)
  const revision = ref(0)

  watch([() => toValue(path), revision], async ([url], _previous, onCleanup) => {
    const controller = new AbortController()
    const { signal } = controller
    onCleanup(() => controller.abort())

    data.value = null
    error.value = null
    loading.value = true

    try {
      const result = await fetchJson(url, { signal })
      if (!signal.aborted) data.value = result
    } catch (requestError) {
      if (!signal.aborted) error.value = requestError
    } finally {
      if (!signal.aborted) loading.value = false
    }
  }, { immediate: true })

  return { data, error, loading, reload: () => revision.value++ }
}
