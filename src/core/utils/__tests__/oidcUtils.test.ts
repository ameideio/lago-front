import { buildOidcLogoutUrl, OIDC_SIGNED_OUT_PARAM, shouldAutoRedirectToOidc } from '../oidcUtils'

describe('oidcUtils', () => {
  describe('buildOidcLogoutUrl', () => {
    it('returns null when required values are missing', () => {
      expect(buildOidcLogoutUrl({})).toBeNull()
    })

    it('builds the RP-initiated logout URL', () => {
      expect(
        buildOidcLogoutUrl({
          clientId: 'lago-billing',
          endSessionEndpoint:
            'https://auth.example.com/realms/ameide/protocol/openid-connect/logout',
          postLogoutRedirectUri: 'https://billing.example.com/login?signed_out=1',
        }),
      ).toBe(
        'https://auth.example.com/realms/ameide/protocol/openid-connect/logout?client_id=lago-billing&post_logout_redirect_uri=https%3A%2F%2Fbilling.example.com%2Flogin%3Fsigned_out%3D1',
      )
    })
  })

  describe('shouldAutoRedirectToOidc', () => {
    it('returns true only for the OIDC-only login route without blockers', () => {
      expect(
        shouldAutoRedirectToOidc({
          isRunningInIframeContext: false,
          isRunningInSalesForceIframe: false,
          lagoErrorCode: null,
          oidcOnly: true,
          search: '',
        }),
      ).toBe(true)
    })

    it('returns false after sign-out', () => {
      expect(
        shouldAutoRedirectToOidc({
          isRunningInIframeContext: false,
          isRunningInSalesForceIframe: false,
          lagoErrorCode: null,
          oidcOnly: true,
          search: `?${OIDC_SIGNED_OUT_PARAM}=1`,
        }),
      ).toBe(false)
    })

    it('returns false when an auth error is present', () => {
      expect(
        shouldAutoRedirectToOidc({
          isRunningInIframeContext: false,
          isRunningInSalesForceIframe: false,
          lagoErrorCode: 'oidc_invalid_code',
          oidcOnly: true,
          search: '',
        }),
      ).toBe(false)
    })
  })
})
