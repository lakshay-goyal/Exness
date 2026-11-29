# Email notifications

`packages/email-notifications` · `@repo/email-notifications`

Sends the trading platform email verification link through the configured Gmail SMTP account.

## Files and responsibilities

| File or directory                     | Responsibility and use case                                                                                    |
| ------------------------------------- | -------------------------------------------------------------------------------------------------------------- |
| `src/send-email-verification-link.ts` | sendEmailVerificationLink builds the verification URL from a token and sends text/HTML email using Nodemailer. |
| `src/index.ts`                        | Public email notification exports. USER_EMAIL and USER_PASSWORD must be configured.                            |

See [the naming conventions](../../docs/NAMING_CONVENTIONS.md) for naming rules and the migration map.
