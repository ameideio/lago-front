import { gql, useApolloClient } from '@apollo/client'
import { Icon } from 'lago-design-system'
import { useEffect } from 'react'
import { generatePath, useNavigate, useSearchParams } from 'react-router-dom'

import {
  getItemFromLS,
  hasDefinedGQLError,
  LagoGQLError,
  onLogIn,
  removeItemFromLS,
  setItemFromLS,
} from '~/core/apolloClient'
import { REDIRECT_AFTER_LOGIN_LS_KEY } from '~/core/constants/localStorageKeys'
import { INVITATION_ROUTE_FORM, LOGIN_ROUTE } from '~/core/router'
import { LagoApiError, useOidcLoginUserMutation } from '~/generated/graphql'

gql`
  mutation oidcLoginUser($input: OidcLoginInput!) {
    oidcLogin(input: $input) {
      token
    }
  }
`

const OidcAuthCallback = () => {
  const navigate = useNavigate()
  const client = useApolloClient()
  const [oidcLoginUser] = useOidcLoginUserMutation({
    context: { silentErrorCodes: [LagoApiError.UnprocessableEntity] },
    fetchPolicy: 'network-only',
  })

  const [searchParams] = useSearchParams()
  const code = searchParams.get('code') || ''
  const state = JSON.parse(searchParams.get('state') || '{}')
  const oidcState = state.state || ''
  const invitationToken = state.invitationToken || undefined
  const redirectPath = state.redirectPath

  if (!code) {
    navigate(LOGIN_ROUTE)
  }

  useEffect(() => {
    const oidcCallback = async () => {
      if (invitationToken) {
        return navigate({
          pathname: generatePath(INVITATION_ROUTE_FORM, {
            token: invitationToken as string,
          }),
          search: `?oidcCode=${code}&oidcState=${oidcState}`,
        })
      }

      const res = await oidcLoginUser({ variables: { input: { code, state: oidcState } } })

      if (res.errors) {
        if (hasDefinedGQLError('OidcUserinfoError', res.errors)) {
          return navigate({
            pathname: LOGIN_ROUTE,
            search: `?lago_error_code=${LagoApiError.OidcUserinfoError}`,
          })
        }

        if (hasDefinedGQLError('OidcInvalidCode', res.errors)) {
          return navigate({
            pathname: LOGIN_ROUTE,
            search: `?lago_error_code=${LagoApiError.OidcInvalidCode}`,
          })
        }

        if (hasDefinedGQLError('LoginMethodNotAuthorized', res.errors)) {
          return navigate({
            pathname: LOGIN_ROUTE,
            search: `?lago_error_code=${LagoApiError.OidcLoginMethodNotAuthorized}`,
          })
        }

        return navigate({
          pathname: LOGIN_ROUTE,
          search: `?lago_error_code=${
            (res.errors[0].extensions as LagoGQLError['extensions']).code
          }`,
        })
      }

      if (!res.data?.oidcLogin) {
        return
      }

      const storedRedirectPath = redirectPath || getItemFromLS(REDIRECT_AFTER_LOGIN_LS_KEY)

      if (redirectPath) {
        setItemFromLS(REDIRECT_AFTER_LOGIN_LS_KEY, redirectPath)
      }

      await onLogIn(client, res.data.oidcLogin.token)

      removeItemFromLS(REDIRECT_AFTER_LOGIN_LS_KEY)

      if (storedRedirectPath) {
        navigate({ pathname: storedRedirectPath })
      }
    }

    oidcCallback()

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="m-auto flex h-40 w-full items-center justify-center">
      <Icon name="processing" color="info" size="large" animation="spin" />
    </div>
  )
}

export default OidcAuthCallback
