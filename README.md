# Planka Activity Watcher

A lightweight service that monitors [Planka](https://planka.app/) for new activities and sends email notifications.

## Features

- Polls the Planka API for new actions at configurable intervals
- Sends email summaries via SMTP when new activities are detected
- Persists state to avoid duplicate notifications
- Lightweight Docker image based on Node.js Alpine

## Quick Start

### Using Docker Compose (Recommended)

1. Clone the repository:
   ```bash
   git clone https://github.com/YOUR_USERNAME/planka-activity-watcher.git
   cd planka-activity-watcher
   ```

2. Create your environment file:
   ```bash
   cp .env.example .env
   ```

3. Edit `.env` with your configuration (see [Configuration](#configuration))

4. Start the service:
   ```bash
   docker compose up -d
   ```

### Using Node.js directly

```bash
npm install
node index.js
```

Note: When running directly, you'll need to set up your own scheduler (e.g., cron) to run the script periodically.

## Configuration

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `PLANKA_URL` | Yes | - | Base URL of your Planka instance |
| `PLANKA_TOKEN` | Yes | - | Planka API token |
| `CHECK_INTERVAL_MINUTES` | No | `120` | Interval between checks (in minutes) |
| `SMTP_HOST` | No | - | SMTP server hostname |
| `SMTP_PORT` | No | `587` | SMTP server port |
| `SMTP_USER` | No | - | SMTP username |
| `SMTP_PASS` | No | - | SMTP password |
| `MAIL_FROM` | No | `SMTP_USER` | Sender email address |
| `MAIL_TO` | No | - | Recipient email address |

### Getting a Planka API Token

1. Log into your Planka instance
2. Open Developer Tools (F12) > Network tab
3. Perform any action and look for API requests
4. Copy the `Authorization: Bearer <token>` value from the request headers

## Building the Docker Image

```bash
docker build -t planka-activity-watcher .
```

## How It Works

1. The service reads the last check timestamp from `/data/state.json`
2. Queries the Planka API for actions created after that timestamp
3. If new actions are found and SMTP is configured, sends an email summary
4. Updates the state file with the current timestamp

## License

MIT
