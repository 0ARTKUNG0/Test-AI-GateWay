# 🌐 Public Access with Cloudflare Tunnel

Your Grammar-Fixer API is now accessible publicly via Cloudflare Tunnel!

## 🔗 Current Public URL

```
https://systematic-mall-accommodate-rna.trycloudflare.com
```

## ✅ What's Already Configured

1. ✅ **CORS**: Your tunnel URL is added to `ALLOW_ORIGINS` in `.env`
2. ✅ **Postman**: Collection includes `cloudflaredUrl` variable
3. ✅ **Documentation**: README updated with cloudflared examples

## 🚀 How to Use

### Quick Test

**Health Check:**

```bash
curl https://systematic-mall-accommodate-rna.trycloudflare.com/api/health
```

**Grammar Check:**

```bash
curl -X POST https://systematic-mall-accommodate-rna.trycloudflare.com/api/grammar/check \
  -H "Content-Type: application/json" \
  -d '{"text":"ผมกำลังไปธนาคารเมื่อวานนี้เพื่อถอนตัง"}'
```

### From Anywhere (JavaScript)

```javascript
// Works from any website or application!
const response = await fetch(
  "https://systematic-mall-accommodate-rna.trycloudflare.com/api/grammar/check",
  {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      text: "She dont like going to they house.",
    }),
  }
);

const result = await response.json();
console.log(result);
```

## 🔒 Security Recommendations

Since your API is now public, consider these security measures:

### 1. Enable API Key Protection

Edit `.env`:

```env
API_KEY=your_strong_secret_key_here
```

Restart the server, then clients must include the header:

```bash
curl -X POST https://systematic-mall-accommodate-rna.trycloudflare.com/api/grammar/check \
  -H "Content-Type: application/json" \
  -H "x-api-key: your_strong_secret_key_here" \
  -d '{"text":"test"}'
```

### 2. Adjust Rate Limits

For public use, you might want stricter limits in `.env`:

```env
RATE_LIMIT_PER_MINUTE=20  # Lower for public access
```

### 3. Monitor Usage

Watch your server logs for unusual activity:

```bash
npm start  # Shows all requests in real-time
```

## ⚠️ Important Notes

### Tunnel URL Changes

- Your current URL `https://systematic-mall-accommodate-rna.trycloudflare.com` is temporary
- It changes every time you restart `cloudflared`
- Free tunnels expire after inactivity

### When URL Changes

1. **Update `.env`**:

   ```env
   ALLOW_ORIGINS=http://localhost:5173,http://localhost:3000,https://your-new-url.trycloudflare.com
   ```

2. **Update Postman**:

   - Open collection settings
   - Update `cloudflaredUrl` variable to new URL

3. **Restart server** to apply changes

### For Permanent URLs

Consider using **Cloudflare Named Tunnels**:

1. Login to Cloudflare:

   ```bash
   cloudflared tunnel login
   ```

2. Create named tunnel:

   ```bash
   cloudflared tunnel create grammar-api
   ```

3. Configure and route:
   ```bash
   cloudflared tunnel route dns grammar-api grammar-api.yourdomain.com
   ```

See: https://developers.cloudflare.com/cloudflare-one/connections/connect-apps/

## 📊 Testing from Different Locations

Your API is now accessible from:

- ✅ Your local machine
- ✅ Mobile devices (same or different networks)
- ✅ Other computers anywhere in the world
- ✅ Web applications hosted anywhere
- ✅ Postman/API testing tools

## 🔧 Troubleshooting

**Q: Getting CORS errors?**

- Make sure your cloudflared URL is in `ALLOW_ORIGINS` in `.env`
- Restart the Node.js server after changing `.env`

**Q: 401 Unauthorized?**

- Check if `API_KEY` is set in `.env`
- Include `x-api-key` header in your requests

**Q: Tunnel URL not working?**

- Verify cloudflared is still running
- Check that Node.js server is running on port 8787
- Test local URL first: `http://localhost:8787/api/health`

**Q: Getting 502 errors?**

- Check if your local server is running
- Verify Gemini API key is valid
- Check server logs for errors

## 🎯 Use Cases

Now you can:

1. **Test from mobile apps** - Build iOS/Android apps that use your API
2. **Share with team** - Let colleagues test the API remotely
3. **Demo to clients** - Show grammar checking in presentations
4. **Integrate with websites** - Use from any web application
5. **Webhook integrations** - Receive grammar checks from external services

---

**Your API is live! 🎉**

Start making requests to:
`https://systematic-mall-accommodate-rna.trycloudflare.com`
