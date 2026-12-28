import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const stubFetch = (body: string, status: number) =>
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(body, { status })))

describe('targetGet', () => {
  beforeEach(() => {
    // seed-lib legge le variabili d'ambiente al momento dell'import.
    vi.resetModules()
    vi.stubEnv('SEED_TARGET_URL', 'https://cms.example')
    vi.stubEnv('SEED_TARGET_API_KEY', 'chiave')
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.unstubAllEnvs()
  })

  it('restituisce il corpo della risposta', async () => {
    stubFetch(JSON.stringify({ docs: [{ id: '1' }], hasNextPage: false }), 200)
    const { targetGet } = await import('@/scripts/seed-lib')

    expect(await targetGet('/api/users')).toEqual({ docs: [{ id: '1' }], hasNextPage: false })
  })

  it('segnala una chiave API non valida invece di sembrare una collezione vuota', async () => {
    stubFetch(JSON.stringify({ errors: [{ message: 'You are not allowed' }] }), 403)
    const { targetGet } = await import('@/scripts/seed-lib')

    await expect(targetGet('/api/users')).rejects.toThrow(/403.*You are not allowed/)
  })

  it('segnala una pagina di errore che non è JSON', async () => {
    stubFetch('<html>Bad Gateway</html>', 502)
    const { targetGet } = await import('@/scripts/seed-lib')

    await expect(targetGet('/api/media')).rejects.toThrow(/502.*Bad Gateway/)
  })
})
