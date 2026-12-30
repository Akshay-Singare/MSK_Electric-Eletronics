import { DEFAULT_SHOP_SETTINGS } from '../constants/appConstants';

export function resolveShopInfo(shopSettings) {
  const shopNameEn = shopSettings?.shopName || DEFAULT_SHOP_SETTINGS.shopName;
  const shopNameMr = shopSettings?.shopNameMarathi || DEFAULT_SHOP_SETTINGS.shopNameMarathi;
  const address = shopSettings?.address || DEFAULT_SHOP_SETTINGS.address;
  const phoneText = shopSettings?.phone || DEFAULT_SHOP_SETTINGS.phone;
  const footerMr =
    shopSettings?.footerMessageMarathi || DEFAULT_SHOP_SETTINGS.footerMessageMarathi;
  const phones = parsePhoneNumbers(phoneText);
  const primaryPhone = phones[0] || '';

  return {
    shopNameEn,
    shopNameMr,
    address,
    phoneText,
    phones,
    primaryPhone,
    footerMr,
  };
}

export function parsePhoneNumbers(phoneText) {
  return String(phoneText || '')
    .split(',')
    .map((p) => p.replace(/\D/g, '').trim())
    .filter((p) => p.length >= 10);
}

export function buildInquiryWhatsAppUrl(primaryPhone, shopNameMr) {
  if (!primaryPhone) return '';
  const message = `नमस्कार, ${shopNameMr} मध्ये उपलब्ध वस्तू आणि दराविषयी माहिती हवी आहे.`;
  return `https://api.whatsapp.com/send?phone=91${primaryPhone}&text=${encodeURIComponent(message)}`;
}
