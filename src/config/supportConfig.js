export const SUPPORT_CONFIG = {
  email: 'fixlypm@gamil.com',
  hours: '8:00 AM – 9:00 PM IST (Monday – Sunday)',
  responseSla: 'Replies within 2–4 hours',
  emergencyNumber: '112',
  privacyUpdatedDate: 'December 20, 2026',
}

export const SUPPORT_ISSUE_CATEGORIES = [
  'Booking / Scheduling Issue',
  'Worker Requests / Account Verification',
  'GPS / Address Autofill Problem',
  'Inspection Quote / Service Quality',
  'App Bug / Technical Issue',
  'Privacy Policy / Data Deletion Request',
  'General Help & Inquiry',
]

export function buildSupportMailtoUrl({
  ticketCode = '',
  name = '',
  email = '',
  mobile = '',
  role = 'Customer',
  category = 'General Help & Inquiry',
  bookingCode = '',
  subject = '',
  message = '',
}) {
  const emailSubject = `[FixlyPM ${ticketCode || 'Support'}] ${category}${subject ? `: ${subject}` : ''}`
  const bodyLines = [
    ticketCode ? `Ticket Reference: ${ticketCode}` : null,
    `User Role: ${role}`,
    `Full Name: ${name}`,
    `Reply Email: ${email}`,
    mobile ? `Mobile: ${mobile}` : null,
    bookingCode ? `Booking ID: ${bookingCode}` : null,
    `Category: ${category}`,
    '',
    'Issue / Enquiry Details:',
    message,
  ].filter((line) => line !== null)

  return `mailto:${SUPPORT_CONFIG.email}?subject=${encodeURIComponent(
    emailSubject
  )}&body=${encodeURIComponent(bodyLines.join('\n'))}`
}
