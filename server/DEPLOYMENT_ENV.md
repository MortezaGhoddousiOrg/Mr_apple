# Production environment configuration

1. Copy `.env.example` to `.env` in this `server` directory.
2. Replace all `CHANGE_ME` values with real credentials from your hosting provider, PostgreSQL, Zarinpal, and SMS.IR.
3. The template is prefilled with `api.mr-apple.ir` and `mr-apple.ir` based on this project. Adjust `ALLOWED_HOSTS`, `CORS_ALLOWED_ORIGINS`, and `CSRF_TRUSTED_ORIGINS` if your actual hosting domains differ or you use a separate admin domain.
4. Set `ZARINPAL_MERCHANT_ID` and ensure `ZARINPAL_CALLBACK_URL` is the public backend URL ending in `/api/orders/payments/zarinpal/verify/`.
5. For live payments, set `ZARINPAL_SANDBOX=False`, `ZARINPAL_API_BASE_URL=https://payment.zarinpal.com`, and `ZARINPAL_STARTPAY_BASE_URL=https://payment.zarinpal.com/pg/StartPay`.
6. For SMS OTP, set the SMS.IR API key. The template ID is prefilled as `459529` because that was the ID hard-coded in the uploaded source; verify that this template still exists in your SMS.IR account. The SMS template must define the parameter `CODE`.
7. Restart the Django/Passenger/Gunicorn process after changing `.env`; environment settings are read when Django starts.

Never commit `.env`. Only `.env.example` belongs in source control. The code reads gateway and OTP configuration from Django settings; there are no longer hard-coded SMS template IDs or frontend production callback domains in the OTP/payment implementation.

## Important provider/account setup

- Zarinpal must approve/activate the merchant account and the merchant ID must be authorized for the domain/business. Use the same currency convention as the project: prices are stored in Toman and the configured multiplier converts them to Rial for the gateway.
- Register the callback URL in the Zarinpal merchant configuration if your account requires it. It must be publicly reachable over HTTPS.
- SMS.IR must have an active API key, an approved verification template, and sufficient SMS credit/permissions. The template parameter name must be exactly `CODE`.
- The `.env` file contains credentials. Restrict its file permissions and do not upload it to a public directory or expose it through Next.js `NEXT_PUBLIC_*` variables.
