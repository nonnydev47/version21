'use server';

import { ContactUsMessage } from '@/lib/generated/prisma';
import prismadb from '@/lib/prismadb';

export interface ContactUsFormData {
  name: string;
  email: string;
  subject?: string;
  message: string;
  consent: string;
}

export const createContactMessage = async (
  data: ContactUsFormData
): Promise<ContactUsMessage | null> => {
  try {
    const contactMessage = await prismadb.contactUsMessage.create({
      data: {
        name: data.name,
        email: data.email,
        subject: data.subject || '',
        message: data.message,
        consent: data.consent,
      },
    });

    return contactMessage;
  } catch (err) {
    console.error('❌ Error creating Contact Us Message:', err);
    return null;
  }
};
