import { describe, expect, it } from 'vitest'
import { DEFAULT_GSC_VERIFICATION, readSiteEnv, readVerificationEnv } from './site-env.mjs'

describe('site verification env', () => {
  it('defaults Google Search Console verification when unset', () => {
    expect(readVerificationEnv({})).toEqual({
      gscVerification: DEFAULT_GSC_VERIFICATION,
      bingVerification: null,
    })
    expect(DEFAULT_GSC_VERIFICATION).toBe('zE2LG1yzop1HW6M3qrm9wFV4Q-SemKO-MINFm3jwe00')
  })

  it('treats empty VITE_GSC_VERIFICATION as the built-in default', () => {
    expect(
      readVerificationEnv({
        VITE_GSC_VERIFICATION: '   ',
      }),
    ).toEqual({
      gscVerification: DEFAULT_GSC_VERIFICATION,
      bingVerification: null,
    })
  })

  it('accepts safe Search Console and Bing tokens', () => {
    expect(
      readVerificationEnv({
        VITE_GSC_VERIFICATION: 'abc_DEF-123',
        VITE_BING_VERIFICATION: 'bingToken99',
      }),
    ).toEqual({
      gscVerification: 'abc_DEF-123',
      bingVerification: 'bingToken99',
    })
  })

  it('rejects unsafe verification values', () => {
    expect(
      readVerificationEnv({
        VITE_GSC_VERIFICATION: '<script>alert(1)</script>',
        VITE_BING_VERIFICATION: 'https://evil.example',
      }),
    ).toEqual({
      gscVerification: null,
      bingVerification: null,
    })
  })

  it('includes verification fields on readSiteEnv', () => {
    const env = readSiteEnv({
      VITE_SITE_URL: 'https://example.test',
      VITE_GSC_VERIFICATION: 'gsc-token',
    })
    expect(env.siteUrl).toBe('https://example.test')
    expect(env.gscVerification).toBe('gsc-token')
    expect(env.bingVerification).toBeNull()
  })
})
