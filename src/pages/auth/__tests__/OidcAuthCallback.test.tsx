import { renderHook, waitFor } from '@testing-library/react'

import { REDIRECT_AFTER_LOGIN_LS_KEY } from '~/core/constants/localStorageKeys'

import OidcAuthCallback from '../OidcAuthCallback'

const mockNavigate = jest.fn()
const mockGetItemFromLS = jest.fn()
const mockRemoveItemFromLS = jest.fn()
const mockOnLogIn = jest.fn()
const mockSetItemFromLS = jest.fn()
const mockOidcLoginUser = jest.fn()
const mockUseSearchParams = jest.fn()
const mockApolloClient = {}

jest.mock('@apollo/client', () => ({
  ...jest.requireActual('@apollo/client'),
  useApolloClient: () => mockApolloClient,
}))

jest.mock('react-router-dom', () => ({
  ...jest.requireActual('react-router-dom'),
  useNavigate: () => mockNavigate,
  useSearchParams: () => mockUseSearchParams(),
  generatePath: jest.fn((route, params) => route.replace(':token', params.token)),
}))

jest.mock('~/core/apolloClient', () => ({
  ...jest.requireActual('~/core/apolloClient'),
  hasDefinedGQLError: jest.fn((code: string, errors: Array<{ extensions?: { code?: string } }>) =>
    errors?.some((e) => e.extensions?.code === code),
  ),
  onLogIn: (...args: unknown[]) => mockOnLogIn(...args),
  getItemFromLS: (key: string) => mockGetItemFromLS(key),
  removeItemFromLS: (key: string) => mockRemoveItemFromLS(key),
  setItemFromLS: (key: string, value: unknown) => mockSetItemFromLS(key, value),
}))

jest.mock('~/generated/graphql', () => ({
  ...jest.requireActual('~/generated/graphql'),
  useOidcLoginUserMutation: () => [mockOidcLoginUser],
}))

const buildSearchParams = (params: Record<string, string>) => {
  const sp = new URLSearchParams()

  Object.entries(params).forEach(([key, value]) => sp.set(key, value))

  return [sp, jest.fn()] as const
}

describe('OidcAuthCallback', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    mockOnLogIn.mockResolvedValue(undefined)
  })

  describe('when login succeeds with a redirect path in localStorage', () => {
    const redirectPath = '/customers/456/information'

    beforeEach(() => {
      mockUseSearchParams.mockReturnValue(
        buildSearchParams({
          code: 'oidc-auth-code',
          state: JSON.stringify({ state: 'oidc-state-value' }),
        }),
      )
      mockOidcLoginUser.mockResolvedValue({
        data: { oidcLogin: { token: 'test-token' } },
      })
      mockGetItemFromLS.mockImplementation((key: string) => {
        if (key === REDIRECT_AFTER_LOGIN_LS_KEY) {
          return redirectPath
        }

        return undefined
      })
    })

    it('reads the redirect path from localStorage', async () => {
      renderHook(() => OidcAuthCallback())

      await waitFor(() => {
        expect(mockGetItemFromLS).toHaveBeenCalledWith(REDIRECT_AFTER_LOGIN_LS_KEY)
      })
    })

    it('navigates to the redirect path', async () => {
      renderHook(() => OidcAuthCallback())

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith({ pathname: redirectPath })
      })
    })
  })

  describe('when login returns a userinfo error', () => {
    beforeEach(() => {
      mockUseSearchParams.mockReturnValue(
        buildSearchParams({
          code: 'oidc-auth-code',
          state: JSON.stringify({ state: 'oidc-state-value' }),
        }),
      )
      mockOidcLoginUser.mockResolvedValue({
        errors: [{ extensions: { code: 'OidcUserinfoError' } }],
      })
    })

    it('redirects to login with the oidc error code', async () => {
      renderHook(() => OidcAuthCallback())

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith(
          expect.objectContaining({
            pathname: '/login',
            search: expect.stringContaining('lago_error_code'),
          }),
        )
      })
    })
  })

  describe('when the callback includes an invitation token', () => {
    beforeEach(() => {
      mockUseSearchParams.mockReturnValue(
        buildSearchParams({
          code: 'oidc-auth-code',
          state: JSON.stringify({ state: 'oidc-state-value', invitationToken: 'inv-token' }),
        }),
      )
    })

    it('redirects to invitation form with oidc params', async () => {
      renderHook(() => OidcAuthCallback())

      await waitFor(() => {
        expect(mockNavigate).toHaveBeenCalledWith(
          expect.objectContaining({
            pathname: '/invitation/inv-token/form',
            search: expect.stringContaining('oidcCode=oidc-auth-code'),
          }),
        )
      })
    })
  })
})
