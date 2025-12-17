# Grammar-Fixer API

Production-ready REST API for grammar checking using Google Gemini AI. Detects spelling, grammar, and wording issues with precise character-level positioning and provides corrected text.

## Features

- 🚀 **Fast & Lightweight** - Built with Fastify
- 🤖 **AI-Powered** - Uses Google Gemini 2.5 Pro
- 🔒 **Secure** - Optional API key protection, rate limiting, CORS
- 📊 **Structured Output** - JSON with issue spans, types, suggestions, and rewritten text
- 🌐 **Multi-language** - Supports Thai, English, and more
- 📝 **Standards-Compliant** - Zod validation, proper HTTP status codes
- 🛡️ **Production-Ready** - Error handling, timeouts, logging

## Prerequisites

- **Node.js** 18+ (uses native `fetch` and `--env-file`)
- **Google Gemini API Key** (free tier available)

## Setup

### 1. Get Gemini API Key

1. Visit [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Sign in with your Google account
3. Click **"Get API Key"** or **"Create API Key"**
4. Copy the generated key

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Edit `.env` and set your Gemini API key:

```env
GEMINI_API_KEY=your_actual_api_key_here
```

**Optional configurations:**

- `PORT` - Server port (default: 8787)
- `GEMINI_MODEL` - Model name (default: gemini-2.5-pro)
- `API_KEY` - Require `x-api-key` header for requests
- `RATE_LIMIT_PER_MINUTE` - Requests per IP per minute (default: 60)
- `MAX_TEXT_LENGTH` - Maximum input text length (default: 8000)
- `ALLOW_ORIGINS` - CORS allowed origins (comma-separated)

## Running the API

### Development Mode

```bash
npm run dev
```

### Production Mode

```bash
npm start
```

Server will start on `http://localhost:8787`

### Using Cloudflare Tunnel (Public Access)

To make your API accessible from anywhere using Cloudflare Tunnel:

**1. Install cloudflared** (if not already installed):

```bash
# Windows (using Chocolatey)
choco install cloudflared

# Or download from: https://github.com/cloudflare/cloudflared/releases
```

**2. Start the tunnel**:

```bash
cloudflared tunnel --url http://localhost:8787
```

This will give you a public URL like:

```
https://systematic-mall-accommodate-rna.trycloudflare.com
```

**3. Update CORS settings** in `.env`:

```env
ALLOW_ORIGINS=http://localhost:5173,http://localhost:3000,https://your-tunnel-url.trycloudflare.com
```

**4. Restart your server** to apply CORS changes.

**5. Test your public API**:

```bash
curl https://your-tunnel-url.trycloudflare.com/api/health
```

**Notes:**

- The tunnel URL changes each time you restart cloudflared (unless using named tunnels)
- Free tunnel URLs expire after inactivity
- For production, consider using [Cloudflare Named Tunnels](https://developers.cloudflare.com/cloudflare-one/connections/connect-apps/)
- **Security**: Always use `API_KEY` in `.env` when exposing to the internet!

## API Endpoints

### `GET /api/health`

Health check endpoint.

**Response:**

```json
{
  "ok": true,
  "provider": "gemini",
  "model": "gemini-2.5-pro"
}
```

### `POST /api/grammar/check`

Check grammar and get corrections.

**Request Headers:**

- `Content-Type: application/json`
- `x-api-key: <your-key>` (only if `API_KEY` is set in `.env`)

**Request Body:**

```json
{
  "text": "ผมกำลังไปธนาคารเมื่อวานนี้เพื่อถอนตัง"
}
```

**Response (200 OK):**

```json
{
  "model": "gemini-2.5-pro",
  "language": "th",
  "issues": [
    {
      "span": "กำลังไป",
      "start": 3,
      "end": 10,
      "type": "grammar",
      "suggestions": ["ไป"]
    },
    {
      "span": "ตัง",
      "start": 37,
      "end": 40,
      "type": "wording",
      "suggestions": ["เงิน"]
    }
  ],
  "rewritten": "เมื่อวานนี้ผมไปธนาคารเพื่อถอนเงิน"
}
```

## Usage Examples

### cURL

**Health Check:**

```bash
curl http://localhost:8787/api/health
```

**Grammar Check (Thai):**

```bash
curl -X POST http://localhost:8787/api/grammar/check \
  -H "Content-Type: application/json" \
  -d '{"text":"ผมกำลังไปธนาคารเมื่อวานนี้เพื่อถอนตัง"}'
```

**Grammar Check (English):**

```bash
curl -X POST http://localhost:8787/api/grammar/check \
  -H "Content-Type: application/json" \
  -d '{"text":"She dont like going to they house."}'
```

**With API Key (if enabled):**

```bash
curl -X POST http://localhost:8787/api/grammar/check \
  -H "Content-Type: application/json" \
  -H "x-api-key: your_secret_key" \
  -d '{"text":"Your text here"}'
```

### Postman

1. Import `postman_collection.json` into Postman
2. **For local testing**: Use the `baseUrl` variable set to `http://localhost:8787`
3. **For public access**: Use the `cloudflaredUrl` variable (already set to your tunnel URL)
   - To switch, replace `{{baseUrl}}` with `{{cloudflaredUrl}}` in requests
   - Or update the `baseUrl` value to your cloudflared URL
4. If using API key protection, set `x-api-key` header in requests
5. Run the pre-configured requests

### JavaScript/Fetch

**Local:**

```javascript
const response = await fetch("http://localhost:8787/api/grammar/check", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    // 'x-api-key': 'your_key', // if required
  },
  body: JSON.stringify({
    text: "She dont like going to they house.",
  }),
});

const result = await response.json();
console.log(result);
```

**Public (via Cloudflare Tunnel):**

```javascript
const response = await fetch(
  "https://systematic-mall-accommodate-rna.trycloudflare.com/api/grammar/check",
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": "your_secret_key", // Recommended when public!
    },
    body: JSON.stringify({
      text: "ผมกำลังไปธนาคารเมื่อวานนี้เพื่อถอนตัง",
    }),
  }
);

const result = await response.json();
console.log(result);
```

## Error Responses

### 400 - Validation Error

```json
{
  "error": "validation_error",
  "details": {
    "text": {
      "_errors": ["Text cannot be empty"]
    }
  }
}
```

**Common causes:**

- Missing `text` field
- Text exceeds `MAX_TEXT_LENGTH`
- Empty text string

### 401 - Unauthorized

```json
{
  "error": "unauthorized"
}
```

**Fix:** Include valid `x-api-key` header (check your `.env` for `API_KEY`)

### 429 - Rate Limited

```json
{
  "error": "rate_limited",
  "retry_after_sec": 60
}
```

**Fix:** Wait for the specified seconds or increase `RATE_LIMIT_PER_MINUTE`

### 502 - AI Backend Failed

```json
{
  "error": "ai_backend_failed",
  "message": "Gemini API error (403): API key not valid"
}
```

**Common causes:**

- Invalid `GEMINI_API_KEY` in `.env`
- Gemini API quota exceeded
- Network connectivity issues
- Gemini service temporarily unavailable

**Fixes:**

- Verify API key is correct at [Google AI Studio](https://aistudio.google.com/app/apikey)
- Check quota limits in your Google Cloud Console
- Wait and retry if service is down

## Project Structure

```
.
├── server.js                 # Main Fastify application
├── geminiGrammarCheck.js     # Gemini API integration module
├── package.json              # Dependencies and scripts
├── .env                      # Environment variables (create from .env.example)
├── .env.example              # Environment variables template
├── README.md                 # This file
├── postman_collection.json   # Postman test collection
└── openapi.yaml              # OpenAPI 3.0 specification
```

## Development

### Code Style

- ESM (ES Modules) - `"type": "module"` in package.json
- Node.js 18+ native `fetch` - no axios
- Zod for validation - type-safe schemas
- Fastify - high-performance web framework

### Logging

- Request logging with IP, method, URL
- Latency tracking for grammar checks
- Error logging (never logs API keys)
- Configurable log levels

### Security

- CORS protection with configurable origins
- Rate limiting per IP address
- Optional API key authentication
- No stack traces in production
- Request body size limits (2MB)

## Troubleshooting

**Q: Server won't start**

- Check that `GEMINI_API_KEY` is set in `.env`
- Ensure port 8787 is not already in use
- Verify Node.js version is 18+

**Q: API returns 502 errors**

- Test your API key at [Google AI Studio](https://aistudio.google.com/)
- Check internet connectivity
- Verify `GEMINI_MODEL` name is correct

**Q: Response is slow**

- Normal response time: 2-5 seconds
- Timeout is set to 30 seconds
- Long texts take more time to process

**Q: API key authentication not working**

- Ensure `API_KEY` is set in `.env`
- Send `x-api-key` header (lowercase, with hyphens)
- Check for typos in header value

## License

MIT

## Support

For issues related to:

- **This API**: Check error messages and logs
- **Gemini API**: Visit [Google AI Documentation](https://ai.google.dev/docs)
- **Node.js**: Ensure version 18+ is installed
