import fs from 'fs';
import axios from 'axios';
import nodemailer from 'nodemailer';

const {
  PLANKA_URL,
  PLANKA_TOKEN,
  CHECK_INTERVAL_MINUTES = 120,
  SMTP_HOST,
  SMTP_PORT = 587,
  SMTP_USER,
  SMTP_PASS,
  MAIL_FROM,
  MAIL_TO
} = process.env;

const STATE_FILE = '/data/state.json';

if (!PLANKA_URL || !PLANKA_TOKEN) {
  throw new Error('PLANKA_URL and PLANKA_TOKEN must be set');
}

const intervalMs = Number(CHECK_INTERVAL_MINUTES) * 60 * 1000;
const now = new Date();
const fallbackDate = new Date(now.getTime() - intervalMs);

const state = fs.existsSync(STATE_FILE)
  ? JSON.parse(fs.readFileSync(STATE_FILE))
  : { lastCheckedAt: fallbackDate.toISOString() };

const res = await axios.get(`${PLANKA_URL}/api/actions`, {
  headers: {
    Authorization: `Bearer ${PLANKA_TOKEN}`,
  },
  params: {
    createdAfter: state.lastCheckedAt,
  },
});

const actions = res.data ?? [];

if (actions.length > 0 && SMTP_HOST && MAIL_TO) {
  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: Number(SMTP_PORT),
    secure: Number(SMTP_PORT) === 465,
    auth: SMTP_USER
      ? {
          user: SMTP_USER,
          pass: SMTP_PASS,
        }
      : undefined,
  });

  const lines = actions.map(a =>
    `• ${a.createdAt} | user=${a.userId} | ${a.type}`
  );

  await transporter.sendMail({
    from: MAIL_FROM || SMTP_USER,
    to: MAIL_TO,
    subject: `Planka: ${actions.length} neue Aktivitäten`,
    text: [
      `Es gab ${actions.length} neue Aktivitäten in Planka:`,
      '',
      ...lines,
    ].join('\n'),
  });

  console.log(`Mail sent: ${actions.length} actions`);
}

fs.mkdirSync('/data', { recursive: true });
fs.writeFileSync(
  STATE_FILE,
  JSON.stringify({ lastCheckedAt: now.toISOString() })
);
