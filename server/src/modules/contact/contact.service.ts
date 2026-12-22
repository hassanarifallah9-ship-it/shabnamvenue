import { prisma } from '../../config/database';
import { createAuditLog } from '../../services/audit.service';
import { ContactMessageInput } from '../enquiries/enquiry.validation';

export async function createContactMessage(
  input: ContactMessageInput,
  meta?: { ipAddress?: string }
) {
  const message = await prisma.contactMessage.create({
    data: {
      name: input.name.trim(),
      email: input.email.toLowerCase(),
      phone: input.phone ?? null,
      subject: input.subject ?? null,
      message: input.message.trim(),
      ipAddress: meta?.ipAddress ?? null,
    },
    select: {
      id: true,
      createdAt: true,
    },
  });

  await createAuditLog({
    action: 'CONTACT_MESSAGE_RECEIVED',
    entityType: 'ContactMessage',
    entityId: message.id,
    ipAddress: meta?.ipAddress,
  });

  return {
    ...message,
    message:
      'Thank you for contacting Shabnam Venue. Our team will respond during enquiry hours.',
  };
}
