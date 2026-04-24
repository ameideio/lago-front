import { gql } from '@apollo/client'
import Stack from '@mui/material/Stack'
import { useEffect, useRef, useState } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'

import { Alert } from '~/components/designSystem/Alert'
import { Button } from '~/components/designSystem/Button'
import { Typography } from '~/components/designSystem/Typography'
import { hasDefinedGQLError } from '~/core/apolloClient'
import { envGlobalVar } from '~/core/apolloClient/reactiveVars/envGlobalVar'
import { DOCUMENTATION_ENV_VARS } from '~/core/constants/externalUrls'
import { addValuesToUrlState } from '~/core/utils/urlUtils'
import { LagoApiError, useOidcAuthorizeMutation } from '~/generated/graphql'
import { useInternationalization } from '~/hooks/core/useInternationalization'

export type OidcAuthModeEnum = 'invite' | 'login'

const getErrorKey = (errorCode: OidcErrorCodes): string => {
  switch (errorCode) {
    case 'oidc_auth_missing_setup':
      return 'text_1761256700934rfsl2le2eyo'
    case 'oidc_userinfo_error':
      return 'text_1761256717488oc8dcd1p8co'
    case 'oidc_login_method_not_authorized':
      return 'text_17521583805554mlsol8fld6'
    case 'user_does_not_exist':
      return 'text_660bfaa2cbc95800a63f48b1'
    default:
      return 'text_62b31e1f6a5b8b1b745ece48'
  }
}

gql`
  mutation oidcAuthorize($input: OidcAuthorizeInput!) {
    oidcAuthorize(input: $input) {
      url
    }
  }
`

const OidcErrorCodes = [
  'oidc_auth_missing_setup',
  'oidc_invalid_code',
  'oidc_userinfo_error',
  'oidc_login_method_not_authorized',
  'user_does_not_exist',
] as const

type OidcErrorCodes = (typeof OidcErrorCodes)[number]

type OidcAuthButtonProps = {
  mode: OidcAuthModeEnum
  label: string
  invitationToken?: string
  hideAlert?: boolean
  autoRedirect?: boolean
}

const triggerOidcAuthorize = async ({
  invitationToken,
  mode,
  oidcAuthorize,
  previousLocation,
  setErrorCode,
}: {
  invitationToken?: string
  mode: OidcAuthModeEnum
  oidcAuthorize: ReturnType<typeof useOidcAuthorizeMutation>[0]
  previousLocation?: string
  setErrorCode: (value?: OidcErrorCodes) => void
}) => {
  const { data, errors } = await oidcAuthorize({
    variables: {
      input: {
        inviteToken: invitationToken,
      },
    },
  })

  if (hasDefinedGQLError('OidcAuthMissingSetup', errors)) {
    return setErrorCode('oidc_auth_missing_setup')
  }

  if (!data?.oidcAuthorize?.url) {
    return setErrorCode('oidc_invalid_code')
  }

  setErrorCode(undefined)

  window.location.href = addValuesToUrlState({
    url: data.oidcAuthorize.url,
    stateType: 'string',
    values: {
      mode,
      ...(previousLocation ? { redirectPath: previousLocation } : {}),
      ...(invitationToken ? { invitationToken } : {}),
    },
  })
}

const OidcAuthButton = ({
  autoRedirect = false,
  invitationToken,
  hideAlert,
  label,
  mode,
}: OidcAuthButtonProps) => {
  const { translate } = useInternationalization()
  const { oidcProviderName } = envGlobalVar()
  const [searchParams] = useSearchParams()
  const [errorCode, setErrorCode] = useState<OidcErrorCodes>()
  const autoRedirectStartedRef = useRef(false)
  const lagoErrorCode = searchParams.get('lago_error_code') || ''
  const location = useLocation()
  const previousLocation = location.state?.from?.pathname

  const [oidcAuthorize, { loading }] = useOidcAuthorizeMutation({
    fetchPolicy: 'network-only',
    context: { silentErrorCodes: [LagoApiError.UnprocessableEntity] },
  })

  useEffect(() => {
    if (lagoErrorCode && OidcErrorCodes.includes(lagoErrorCode as OidcErrorCodes)) {
      setErrorCode(lagoErrorCode as OidcErrorCodes)
      history.replaceState({}, '', window.location.pathname)
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (!autoRedirect || !!errorCode || autoRedirectStartedRef.current) {
      return
    }

    autoRedirectStartedRef.current = true

    void triggerOidcAuthorize({
      invitationToken,
      mode,
      oidcAuthorize,
      previousLocation,
      setErrorCode,
    })
  }, [autoRedirect, errorCode, invitationToken, mode, oidcAuthorize, previousLocation])

  return (
    <Stack spacing={8}>
      {!!errorCode && !hideAlert && (
        <Alert type="danger" data-test="oidc-auth-button-error-alert">
          <Typography
            color="textSecondary"
            html={translate(getErrorKey(errorCode), {
              href: DOCUMENTATION_ENV_VARS,
              method: translate('text_1761256350207jlwm1kjx7qj'),
              provider: oidcProviderName,
            })}
          />
        </Alert>
      )}

      <Button
        fullWidth
        size="large"
        variant="tertiary"
        loading={loading}
        onClick={async () => {
          autoRedirectStartedRef.current = true

          await triggerOidcAuthorize({
            invitationToken,
            mode,
            oidcAuthorize,
            previousLocation,
            setErrorCode,
          })
        }}
      >
        {label}
      </Button>
    </Stack>
  )
}

export default OidcAuthButton
