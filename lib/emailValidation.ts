// Inline address validation for the public forms, via ZeroBounce.
//
// The point is to keep dead and throwaway addresses out of the list before
// anything is sent, because bounces and spam complaints damage the sending
// reputation of lengmedia.com, which is the same domain client email goes out
// on. Catching a typo at submit also means the person actually gets their
// report rather than silently never receiving it.
//
// FAILS OPEN, deliberately. No key, a timeout, an outage or an unrecognised
// status all return ok. A third party being down must never stop someone
// getting the thing they just filled in a form for. `checked` records whether
// the verdict is real, so the follow up list can tell the difference between
// "confirmed good" and "never actually checked".

const ENDPOINT = 'https://api.zerobounce.net/v2/validate'
const TIMEOUT_MS = 4000

export interface EmailCheck {
  ok: boolean
  /** True only when ZeroBounce actually answered. */
  checked: boolean
  status: string
  subStatus: string
  /** Shown to the person when ok is false. */
  reason?: string
  /** ZeroBounce's correction for an obvious typo, e.g. someone@gmail.com */
  didYouMean?: string
}

const pass = (status: string, checked = false): EmailCheck => ({ ok: true, checked, status, subStatus: '' })

/** Statuses we refuse. Everything else is allowed through. */
const REASONS: Record<string, string> = {
  mailbox_not_found: 'That mailbox does not exist. Worth checking the spelling.',
  failed_syntax_check: 'That address is not formatted correctly.',
  possible_typo: 'That looks like a typo.',
  no_dns_entries: 'That domain cannot receive email.',
  unroutable_ip_address: 'That domain cannot receive email.',
  disposable: 'That is a temporary address. We need one you will still be reading next week.',
  toxic: 'We cannot send to that address.',
}

export async function validateEmail(email: string, ip?: string): Promise<EmailCheck> {
  const key = process.env.ZEROBOUNCE_API_KEY
  if (!key) return pass('not_checked')

  let data: Record<string, unknown>
  try {
    const url = new URL(ENDPOINT)
    url.searchParams.set('api_key', key)
    url.searchParams.set('email', email)
    if (ip) url.searchParams.set('ip_address', ip)

    const res = await fetch(url, { signal: AbortSignal.timeout(TIMEOUT_MS) })
    if (!res.ok) {
      console.error(`ZeroBounce responded ${res.status}, allowing the address through`)
      return pass('check_failed')
    }
    data = await res.json()
  } catch (err) {
    console.error('ZeroBounce unreachable, allowing the address through', err)
    return pass('check_failed')
  }

  const status = String(data.status ?? '').toLowerCase()
  const subStatus = String(data.sub_status ?? '').toLowerCase()
  const didYouMean = typeof data.did_you_mean === 'string' && data.did_you_mean ? data.did_you_mean : undefined
  const reject = (reason: string): EmailCheck => ({ ok: false, checked: true, status, subStatus, reason, didYouMean })

  switch (status) {
    case 'valid':
      return { ok: true, checked: true, status, subStatus }

    // Neither provable good nor provable bad. Plenty of real company domains
    // accept everything at the gateway, so refusing these would turn away
    // exactly the businesses this tool is for.
    case 'catch-all':
    case 'unknown':
      return { ok: true, checked: true, status, subStatus }

    case 'invalid':
      return reject(REASONS[subStatus] ?? 'We could not deliver to that address.')

    case 'spamtrap':
    case 'abuse':
      return reject('We cannot send to that address.')

    case 'do_not_mail':
      // A shared mailbox like info@ or hello@ is how most small stores run, so
      // those go through. Throwaway and toxic addresses do not.
      if (subStatus.startsWith('role_based')) return { ok: true, checked: true, status, subStatus }
      return reject(REASONS[subStatus] ?? 'We cannot send to that address.')

    default:
      // An unrecognised status is our problem, not theirs.
      console.error(`ZeroBounce returned unrecognised status "${status}", allowing the address through`)
      return pass(status || 'check_failed')
  }
}
