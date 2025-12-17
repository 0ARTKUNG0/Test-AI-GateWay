# 🚀 Quick Start Guide

## Setup in 3 Steps

### 1️⃣ Install Dependencies

```bash
npm install
```

### 2️⃣ Configure Your API Key

1. Get a free Gemini API key from: https://aistudio.google.com/app/apikey
2. Open `.env` file
3. Replace `your_gemini_api_key_here` with your actual key:
   ```
   GEMINI_API_KEY=AIzaSyC...your_actual_key_here
   ```

### 3️⃣ Start the Server

```bash
npm start
```

Server will run on: **http://localhost:8787**

---

## Test It Now

### Option 1: Using cURL

```bash
curl -X POST http://localhost:8787/api/grammar/check \
  -H "Content-Type: application/json" \
  -d "{\"text\":\"ผมกำลังไปธนาคารเมื่อวานนี้เพื่อถอนตัง\"}"
```

### Option 2: Using Postman

1. Import `postman_collection.json`
2. Set variable `baseUrl` to `http://localhost:8787`
3. Run "Grammar Check - Thai Sample"

---

## What You Get

All files are ready to use:

- ✅ **server.js** - Fastify server with routes
- ✅ **geminiGrammarCheck.js** - Gemini API integration
- ✅ **package.json** - Dependencies configured
- ✅ **.env** - Environment variables (add your API key!)
- ✅ **README.md** - Full documentation
- ✅ **postman_collection.json** - Ready-to-import tests
- ✅ **openapi.yaml** - API specification

---

## Next Steps

1. **Get your API key** → https://aistudio.google.com/app/apikey
2. **Update `.env`** with your key
3. **Run `npm install`** (if not already done)
4. **Run `npm start`**
5. **Test with Postman** or cURL

See **README.md** for complete documentation!
