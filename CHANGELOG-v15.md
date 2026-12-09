# Froventa Project v15

## Customer account experience
- Replaced the sign-in placeholder with a responsive customer account area.
- Added account creation with full name, email, WhatsApp number, password and confirmation.
- Added a local preview email-verification code flow.
- Added sign-in, password recovery preview, profile editing, communication preferences, password update and sign-out.
- Added a customer dashboard with a local order-history placeholder.
- Passwords are not stored in plaintext; the local preview uses a salted PBKDF2 hash through Web Crypto.

## Important preview boundary
This is not production authentication. Verification and recovery codes are displayed in the browser and are not emailed. Customer records are stored in browser localStorage and do not sync across devices or origins. Production must use Supabase Auth (or an equivalent secure authentication service), real email OTP delivery, server-side authorization, database-backed profiles and order history, rate limiting, account recovery and privacy/data deletion controls. Do not use a reused or real password in this preview.
