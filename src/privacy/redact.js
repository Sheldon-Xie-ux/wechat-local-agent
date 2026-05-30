const PHONE_RE = /\b1[3-9]\d{9}\b/g;
const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const URL_RE = /https?:\/\/\S+/g;

export function redactText(text) {
  return String(text || '')
    .replace(PHONE_RE, '[phone]')
    .replace(EMAIL_RE, '[email]')
    .replace(URL_RE, '[url]');
}

export function redactMessage(message) {
  return {
    ...message,
    content: redactText(message.content),
  };
}
