// server helper: createPaystackRecipient(bankAccountNumber, bankCode, name) -> returns recipient_code
async function createPaystackRecipient(
  accountNumber: string,
  bankCode: string,
  name: string
) {
  const r = await fetch('https://api.paystack.co/transferrecipient', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      type: 'nuban',
      name,
      account_number: accountNumber,
      bank_code: bankCode,
      currency: 'NGN',
    }),
  });
  const j = await r.json();
  if (!r.ok) throw j;
  return j.data.recipient_code; // persist this in DB as paystackRecipientCode
}
