export const OIDC_SIGNED_OUT_PARAM = 'signed_out'

type BuildOidcLogoutUrlArgs = {
  clientId?: string
  endSessionEndpoint?: string
  postLogoutRedirectUri?: string
}

type ShouldAutoRedirectToOidcArgs = {
  isRunningInIframeContext: boolean
  isRunningInSalesForceIframe: boolean
  lagoErrorCode?: string | null
  oidcOnly: boolean
  search: string
}

export const buildOidcLogoutUrl = ({
  clientId,
  endSessionEndpoint,
  postLogoutRedirectUri,
}: BuildOidcLogoutUrlArgs): string | null => {
  if (!clientId || !endSessionEndpoint || !postLogoutRedirectUri) {
    return null
  }

  const url = new URL(endSessionEndpoint)

  url.searchParams.set('client_id', clientId)
  url.searchParams.set('post_logout_redirect_uri', postLogoutRedirectUri)

  return url.toString()
}

export const shouldAutoRedirectToOidc = ({
  isRunningInIframeContext,
  isRunningInSalesForceIframe,
  lagoErrorCode,
  oidcOnly,
  search,
}: ShouldAutoRedirectToOidcArgs): boolean => {
  if (!oidcOnly || isRunningInIframeContext || isRunningInSalesForceIframe || !!lagoErrorCode) {
    return false
  }

  return !new URLSearchParams(search).has(OIDC_SIGNED_OUT_PARAM)
}
