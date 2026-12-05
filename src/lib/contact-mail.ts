export function mailConfigured() {
  return ['RESEND_API_KEY', 'CONTACT_FROM', 'CONTACT_TO']
    .every((key) => Boolean(process.env[key]?.trim()));
}

export async function deliverEnquiry(
  id: string, name: string, phone: string, message: string,
) {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    redirect: 'error',
    signal: AbortSignal.timeout(15000),
    headers: {
      Authorization: 'Bearer ' + process.env.RESEND_API_KEY!.trim(),
      'Content-Type': 'application/json',
      'Idempotency-Key': 'gabriela-enquiry-' + id,
    },
    body: JSON.stringify({
      from: process.env.CONTACT_FROM!.trim(),
      to: process.env.CONTACT_TO!.split(',').map(s => s.trim()).filter(Boolean),
      subject: 'Gabriela Isabell | Project enquiry',
      text: [
        'Name: ' + name,
        'WhatsApp: +' + phone,
        'Reply on WhatsApp: https://wa.me/' + phone,
        '', message || 'No message supplied.',
      ].join('\n'),
    }),
  });
  if (response.status === 429) return 'limited';
  const receipt = response.ok ? await response.json() : null;
  return typeof receipt?.id === 'string' && receipt.id.trim() ? 'accepted' : 'failed';
}
