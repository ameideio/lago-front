#!/bin/bash

rm -rf ./env-config.js
touch ./env-config.js

api_url_value=$(echo $API_URL)
domain_value=$(echo $LAGO_DOMAIN)
app_env_value=$(echo $APP_ENV)
lago_oauth_proxy_url_value=$(echo $LAGO_OAUTH_PROXY_URL)
lago_oidc_client_id_value=$(echo $LAGO_OIDC_CLIENT_ID)
lago_oidc_end_session_endpoint_value=$(echo $LAGO_OIDC_END_SESSION_ENDPOINT)
lago_oidc_only_value=$(echo $LAGO_OIDC_ONLY)
lago_oidc_provider_name_value=$(echo $LAGO_OIDC_PROVIDER_NAME)
lago_disable_signup_value=$(echo $LAGO_DISABLE_SIGNUP)
nango_public_key=$(echo $NANGO_PUBLIC_KEY)
sentry_dsn_value=$(echo $SENTRY_DSN)
lago_disable_pdf_generation=$(echo $LAGO_DISABLE_PDF_GENERATION)
lago_superset_url=$(echo $LAGO_SUPERSET_URL)

echo "window.API_URL = \"$api_url_value\"" >> ./env-config.js
echo "window.LAGO_DOMAIN = \"$domain_value\"" >> ./env-config.js
echo "window.APP_ENV = \"$app_env_value\"" >> ./env-config.js
echo "window.LAGO_OAUTH_PROXY_URL = \"$lago_oauth_proxy_url_value\"" >> ./env-config.js
echo "window.LAGO_OIDC_CLIENT_ID = \"$lago_oidc_client_id_value\"" >> ./env-config.js
echo "window.LAGO_OIDC_END_SESSION_ENDPOINT = \"$lago_oidc_end_session_endpoint_value\"" >> ./env-config.js
echo "window.LAGO_OIDC_ONLY = \"$lago_oidc_only_value\"" >> ./env-config.js
echo "window.LAGO_OIDC_PROVIDER_NAME = \"$lago_oidc_provider_name_value\"" >> ./env-config.js
echo "window.LAGO_DISABLE_SIGNUP = \"$lago_disable_signup_value\"" >> ./env-config.js
echo "window.NANGO_PUBLIC_KEY = \"$nango_public_key\"" >> ./env-config.js
echo "window.SENTRY_DSN = \"$sentry_dsn_value\"" >> ./env-config.js
echo "window.LAGO_DISABLE_PDF_GENERATION = \"$lago_disable_pdf_generation\"" >> ./env-config.js
echo "window.LAGO_SUPERSET_URL = \"$lago_superset_url\"" >> ./env-config.js
