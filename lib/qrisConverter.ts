export interface EmvTlvField {
  tag: string;
  value: string;
}

export interface DynamicQrisResult {
  dynamicQris: string;
  merchantName: string;
  merchantCity: string;
  nmid?: string;
  crc: string;
  qrImageUrl: string;
}

/**
 * Compute CRC-16/CCITT-FALSE checksum (poly 0x1021, init 0xFFFF) required by EMVCo / ASPI QRIS Tag 63.
 */
export function calculateCrc16Ccitt(payload: string): string {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i++) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let j = 0; j < 8; j++) {
      crc = (crc & 0x8000) !== 0 ? (crc << 1) ^ 0x1021 : crc << 1;
      crc &= 0xffff;
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

/** Parse top-level EMVCo TLV (Tag[2] + Length[2] + Value[Len]) fields. */
export function parseEmvTlv(raw: string): EmvTlvField[] {
  const fields: EmvTlvField[] = [];
  let cursor = 0;
  const trimmed = raw.trim();

  while (cursor + 4 <= trimmed.length) {
    const tag = trimmed.slice(cursor, cursor + 2);
    const lenStr = trimmed.slice(cursor + 2, cursor + 4);
    const len = Number.parseInt(lenStr, 10);
    if (!Number.isFinite(len) || len < 0 || cursor + 4 + len > trimmed.length) {
      throw new Error(`Invalid EMVCo TLV structure at offset ${cursor} (tag ${tag}).`);
    }
    const value = trimmed.slice(cursor + 4, cursor + 4 + len);
    fields.push({ tag, value });
    cursor += 4 + len;
  }

  return fields;
}

export function getConfiguredStaticQris(): string | null {
  const raw = process.env.QRIS_STATIC_TEMPLATE?.trim();
  return raw && raw.length >= 40 ? raw : null;
}

/**
 * Convert an Indonesian static QRIS string (e.g. DANA Bisnis / GoPay Merchant)
 * into a scannable EMVCo Dynamic QRIS locked to the exact checkout amount.
 */
export function convertStaticToDynamicQris(staticQris: string, amount: number): DynamicQrisResult {
  const roundedAmount = Math.max(1, Math.round(amount));
  const amountStr = String(roundedAmount);
  const parsed = parseEmvTlv(staticQris);

  const outputFields: EmvTlvField[] = [];
  let insertedAmount = false;
  let merchantName = 'BeanVoyage Merchant';
  let merchantCity = 'Indonesia';
  let nmid: string | undefined;

  for (const field of parsed) {
    if (field.tag === '63' || field.tag === '54') continue;
    if (field.tag === '59') merchantName = field.value.trim() || merchantName;
    if (field.tag === '60') merchantCity = field.value.trim() || merchantCity;
    if (field.tag === '51') {
      try {
        const subTags = parseEmvTlv(field.value);
        const nmidField = subTags.find((s) => s.tag === '02');
        if (nmidField?.value) nmid = nmidField.value.trim();
      } catch {
        // Ignore malformed sub-TLV inside tag 51
      }
    }

    if (field.tag === '01') {
      outputFields.push({ tag: '01', value: '12' }); // Dynamic Point of Initiation
      continue;
    }

    if (field.tag === '58' && !insertedAmount) {
      outputFields.push({ tag: '54', value: amountStr });
      insertedAmount = true;
    }

    outputFields.push(field);

    if (field.tag === '53' && !insertedAmount) {
      outputFields.push({ tag: '54', value: amountStr });
      insertedAmount = true;
    }
  }

  if (!insertedAmount) {
    outputFields.push({ tag: '54', value: amountStr });
  }

  const serializedWithoutCrc =
    outputFields
      .map((f) => `${f.tag}${String(f.value.length).padStart(2, '0')}${f.value}`)
      .join('') + '6304';

  const crc = calculateCrc16Ccitt(serializedWithoutCrc);
  const dynamicQris = `${serializedWithoutCrc}${crc}`;

  return {
    dynamicQris,
    merchantName,
    merchantCity,
    nmid,
    crc,
    qrImageUrl: `https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=12&data=${encodeURIComponent(dynamicQris)}`,
  };
}
