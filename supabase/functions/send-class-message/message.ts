export const classRecipients = (memberIds: string[], profiles: { user_id: string; role: string; email: string }[]) => {
  const members = new Set(memberIds);
  return [...new Set(profiles.filter(profile => members.has(profile.user_id) && profile.role === 'student')
    .map(profile => profile.email.trim().toLowerCase()).filter(Boolean))].sort();
};

const escape = (text: string) => text.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]!));

export const classEmailBatch = (recipients: string[], subject: string, message: string) => recipients.map(to => ({
  from: 'Rekenslim <info@rekenslim.nl>',
  to: [to],
  subject,
  text: message,
  html: `<div style="font-family:sans-serif;max-width:600px;margin:auto"><h2>${escape(subject)}</h2><div style="white-space:pre-wrap;line-height:1.6">${escape(message)}</div><hr/><p>Dit bericht is verzonden via Rekenslim.</p></div>`,
  reply_to: 'info@rekenslim.nl',
}));