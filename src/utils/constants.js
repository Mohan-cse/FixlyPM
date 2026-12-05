export const BOOKING_STATUSES = [
  'Pending',
  'Worker Assigned',
  'Accepted',
  'Worker On The Way',
  'Worker Arrived',
  'Service In Progress',
  'Completed',
  'Cancelled',
]

export const ALLOWED_WORKER_TRANSITIONS = {
  Accepted: 'Worker On The Way',
  'Worker On The Way': 'Worker Arrived',
  'Worker Arrived': 'Service In Progress',
  'Service In Progress': 'Completed',
}

export const CANCELLABLE_STATUSES = [
  'Pending',
  'Worker Assigned',
  'Accepted',
  'Worker On The Way',
]

export const TIME_SLOTS = [
  '09:00 AM - 11:00 AM',
  '10:00 AM - 12:00 PM',
  '12:00 PM - 02:00 PM',
  '02:00 PM - 04:00 PM',
  '04:00 PM - 06:00 PM',
  '06:00 PM - 08:00 PM',
]
