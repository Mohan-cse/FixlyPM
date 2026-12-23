export function mapServiceRow(row) {
  return {
    id: row.id,
    name: row.name,
    shortDescription: row.short_description,
    fullDescription: row.full_description,
    demoStartingPrice: Number(row.demo_starting_price) || 299,
    estimatedDuration: row.estimated_duration || '45 - 90 mins',
    iconName: row.icon_name || 'Wrench',
    popular: Boolean(row.popular),
    commonTasks: Array.isArray(row.common_tasks) ? row.common_tasks : [],
  }
}

export function mapPublicWorkerRow(row, reviews = []) {
  const workerReviews = reviews
    .filter((r) => r.worker_id === row.id)
    .map((r) => ({
      id: r.id,
      customerName: r.customer_name || 'Verified Customer',
      rating: Number(r.rating),
      comment: r.comment,
      date: (r.created_at || '').split('T')[0],
    }))

  const serviceIds =
    Array.isArray(row.service_ids) && row.service_ids.length > 0
      ? row.service_ids
      : row.service_id
        ? [row.service_id]
        : ['electrician']

  const hasApproxCoords = row.approx_lat != null && row.approx_lng != null

  return {
    id: row.id,
    name: row.full_name || 'Service Professional',
    email: '',
    mobile: '',
    serviceId: row.service_id || serviceIds[0],
    serviceIds,
    profession: row.profession,
    experienceYears: Number(row.experience_years) || 1,
    serviceArea: row.service_area || '',
    city: row.city || '',
    description: row.description || '',
    skills: Array.isArray(row.skills) ? row.skills : [],
    estimatedPrice: Number(row.estimated_price) || 349,
    sampleRating: Number(row.rating) || 5.0,
    sampleReviewCount: Number(row.review_count) || 0,
    sampleCompletedJobs: Number(row.completed_jobs) || 0,
    isOnline: Boolean(row.is_online),
    demoVerified: row.verification_status === 'verified',
    verificationStatus: row.verification_status || 'pending',
    idProofName: '',
    idProofDataUrl: '',
    tradeCertName: '',
    tradeCertDataUrl: '',
    verificationNotes: '',
    whatsappAlertsEnabled: row.whatsapp_alerts_enabled ?? true,
    liveLocation: hasApproxCoords
      ? { lat: Number(row.approx_lat), lng: Number(row.approx_lng), approximate: true }
      : null,
    avatarBg: row.avatar_bg || 'bg-electric-600',
    sampleReviews: workerReviews,
  }
}

export function mapWorkerRow(row, reviews = []) {
  const profile = row.profiles || {}
  const workerReviews = reviews
    .filter((r) => r.worker_id === row.id)
    .map((r) => ({
      id: r.id,
      customerName: r.customer_name || 'Verified Customer',
      rating: Number(r.rating),
      comment: r.comment,
      date: (r.created_at || '').split('T')[0],
    }))

  const serviceIds =
    Array.isArray(row.service_ids) && row.service_ids.length > 0
      ? row.service_ids
      : row.service_id
        ? [row.service_id]
        : ['electrician']

  return {
    id: row.id,
    name: profile.full_name || 'Service Professional',
    email: profile.email || '',
    mobile: profile.mobile || '',
    serviceId: row.service_id || serviceIds[0],
    serviceIds,
    profession: row.profession,
    experienceYears: Number(row.experience_years) || 1,
    serviceArea: row.service_area || '',
    city: row.city || '',
    description: row.description || '',
    skills: Array.isArray(row.skills) ? row.skills : [],
    estimatedPrice: Number(row.estimated_price) || 349,
    sampleRating: Number(row.rating) || 5.0,
    sampleReviewCount: Number(row.review_count) || 0,
    sampleCompletedJobs: Number(row.completed_jobs) || 0,
    isOnline: Boolean(row.is_online),
    demoVerified: row.verification_status === 'verified',
    verificationStatus: row.verification_status || 'pending',
    idProofName: row.id_proof_name || row.live_location?.idProofName || '',
    idProofDataUrl: row.id_proof_data_url || row.live_location?.idProofDataUrl || '',
    tradeCertName: row.trade_cert_name || row.live_location?.tradeCertName || '',
    tradeCertDataUrl: row.trade_cert_data_url || row.live_location?.tradeCertDataUrl || '',
    verificationNotes: row.verification_notes || row.live_location?.verificationNotes || '',
    whatsappAlertsEnabled:
      row.whatsapp_alerts_enabled ?? row.live_location?.whatsappAlertsEnabled ?? true,
    liveLocation: row.live_location || null,
    avatarBg: row.avatar_bg || 'bg-electric-600',
    sampleReviews: workerReviews,
  }
}

export function mapCustomerRow(row) {
  return {
    id: row.id,
    name: row.full_name,
    email: row.email,
    mobile: row.mobile || '',
    address: row.address || {
      building: '',
      street: '',
      area: '',
      city: '',
      pinCode: '',
      directions: '',
    },
    createdAt: row.created_at,
  }
}

export function mapBookingRow(row) {
  const reviewRow = Array.isArray(row.reviews) ? row.reviews[0] : row.reviews
  return {
    id: row.id,
    bookingId: row.booking_code,
    customerId: row.customer_id,
    customerName: row.customer_name,
    customerMobile: row.customer_mobile || '',
    workerId: row.worker_id || null,
    requestedWorkerId: row.requested_worker_id || null,
    serviceId: row.service_id,
    serviceName: row.service_name,
    problemDescription: row.problem_description,
    additionalRequirements: row.additional_requirements || '',
    imageAttachmentName: row.image_attachment_name || '',
    imageDataUrl: row.image_data_url || row.address?.photoDataUrl || '',
    afterWorkPhotoDataUrl:
      row.after_work_photo_data_url || row.address?.afterWorkPhotoDataUrl || '',
    voiceNoteDataUrl: row.voice_note_data_url || row.address?.voiceNoteDataUrl || '',
    callbackRequested: Boolean(row.callback_requested ?? row.address?.callbackRequested),
    isEmergency: Boolean(row.is_emergency ?? row.address?.isEmergency),
    finalQuoteAmount: Number(row.final_quote_amount ?? row.address?.finalQuoteAmount) || 0,
    quoteNotes: row.quote_notes || row.address?.quoteNotes || '',
    quoteStatus: row.quote_status || row.address?.quoteStatus || 'none',
    warrantyDays: Number(row.warranty_days ?? row.address?.warrantyDays) || 0,
    address: row.address || {},
    scheduledDate: row.scheduled_date,
    scheduledTime: row.scheduled_time,
    isAsap: Boolean(row.is_asap),
    estimatedServiceCharge: Number(row.estimated_service_charge) || 0,
    demoPlatformFee: Number(row.platform_fee) || 0,
    estimatedPrice: Number(row.estimated_price) || 0,
    bookingStatus: row.booking_status,
    completionOtp: row.completion_otp || '',
    rejectedByWorkerIds: Array.isArray(row.rejected_by_worker_ids)
      ? row.rejected_by_worker_ids
      : [],
    statusHistory: Array.isArray(row.status_history) ? row.status_history : [],
    review: reviewRow
      ? {
          rating: Number(reviewRow.rating),
          comment: reviewRow.comment,
          createdAt: reviewRow.created_at,
        }
      : null,
    createdAt: row.created_at,
  }
}

export function mapNotificationRow(row) {
  return {
    id: row.id,
    recipientRole: row.recipient_role,
    recipientId: row.recipient_id,
    title: row.title,
    message: row.message,
    bookingId: row.booking_code || null,
    read: Boolean(row.read),
    createdAt: row.created_at,
  }
}

export function mapSupportInquiryRow(row) {
  return {
    id: row.id,
    ticketCode: row.ticket_code,
    userId: row.user_id || null,
    userRole: row.user_role || 'guest',
    fullName: row.full_name,
    email: row.email,
    mobile: row.mobile || '',
    category: row.category || 'General Help & Inquiry',
    bookingCode: row.booking_code || '',
    subject: row.subject || '',
    message: row.message,
    status: row.status || 'Open',
    adminNotes: row.admin_notes || '',
    createdAt: row.created_at,
  }
}
