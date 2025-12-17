import 'dotenv/config';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import rateLimit from '@fastify/rate-limit';
import { z } from 'zod';
import { grammarCheck } from './geminiGrammarCheck.js';

const fastify = Fastify({
  logger: {
    level: 'info',
    serializers: {
      req: (req) => ({
        method: req.method,
        url: req.url,
        ip: req.ip,
      }),
      res: (res) => ({
        statusCode: res.statusCode,
      }),
    },
  },
  bodyLimit: 2 * 1024 * 1024, // 2MB
});

// Environment variables
const PORT = parseInt(process.env.PORT || '8787', 10);
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-pro';
const ALLOW_ORIGINS = process.env.ALLOW_ORIGINS?.split(',').map(o => o.trim()) || [];
const API_KEY = process.env.API_KEY || '';
const RATE_LIMIT_PER_MINUTE = parseInt(process.env.RATE_LIMIT_PER_MINUTE || '60', 10);
const MAX_TEXT_LENGTH = parseInt(process.env.MAX_TEXT_LENGTH || '8000', 10);

// CORS setup
await fastify.register(cors, {
  origin: ALLOW_ORIGINS.length > 0 ? ALLOW_ORIGINS : true,
  credentials: true,
});

// Rate limiting
await fastify.register(rateLimit, {
  max: RATE_LIMIT_PER_MINUTE,
  timeWindow: '1 minute',
  errorResponseBuilder: (req, context) => {
    const retryAfter = Math.ceil(context.ttl / 1000);
    return {
      error: 'rate_limited',
      retry_after_sec: retryAfter,
    };
  },
});

// Custom error handler - never leak stack traces in production
fastify.setErrorHandler((error, request, reply) => {
  const isDev = process.env.NODE_ENV === 'development';
  
  // Log full error server-side
  fastify.log.error({ err: error, url: request.url }, 'Request error');
  
  // Zod validation errors
  if (error.validation) {
    return reply.status(400).send({
      error: 'validation_error',
      details: error.validation,
    });
  }
  
  // Rate limit errors
  if (error.statusCode === 429) {
    return reply.status(429).send({
      error: 'rate_limited',
      retry_after_sec: 60,
    });
  }
  
  // Generic errors - sanitize response
  const statusCode = error.statusCode || 500;
  reply.status(statusCode).send({
    error: error.message || 'internal_server_error',
    ...(isDev && { stack: error.stack }),
  });
});

// API Key middleware (only if API_KEY is set)
const requireApiKey = async (request, reply) => {
  if (API_KEY && request.headers['x-api-key'] !== API_KEY) {
    reply.status(401).send({ error: 'unauthorized' });
  }
};

// Health check endpoint
fastify.get('/api/health', async (request, reply) => {
  return {
    ok: true,
    provider: 'gemini',
    model: GEMINI_MODEL,
  };
});

// Grammar check endpoint
const checkRequestSchema = z.object({
  text: z.string()
    .min(1, 'Text cannot be empty')
    .max(MAX_TEXT_LENGTH, `Text cannot exceed ${MAX_TEXT_LENGTH} characters`),
});

fastify.post('/api/grammar/check', {
  preHandler: API_KEY ? requireApiKey : undefined,
}, async (request, reply) => {
  const startTime = Date.now();
  
  try {
    // Validate request body
    const parsed = checkRequestSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({
        error: 'validation_error',
        details: parsed.error.format(),
      });
    }
    
    const { text } = parsed.data;
    
    // Call Gemini API
    const result = await grammarCheck(text);
    
    // Log latency
    const latency = Date.now() - startTime;
    fastify.log.info({ latency, textLength: text.length }, 'Grammar check completed');
    
    // Return response
    return {
      model: GEMINI_MODEL,
      ...result,
    };
    
  } catch (error) {
    fastify.log.error({ err: error }, 'Grammar check failed');
    
    // AI backend errors
    if (error.message?.includes('Gemini API') || error.status) {
      return reply.status(502).send({
        error: 'ai_backend_failed',
        message: error.message || 'Upstream service error',
      });
    }
    
    throw error;
  }
});

// Start server
const start = async () => {
  try {
    // Validate required env vars
    if (!process.env.GEMINI_API_KEY) {
      throw new Error('GEMINI_API_KEY is required in .env file');
    }
    
    await fastify.listen({ port: PORT, host: '0.0.0.0' });
    console.log(`🚀 Grammar-Fixer API running on http://localhost:${PORT}`);
    console.log(`📊 Model: ${GEMINI_MODEL}`);
    console.log(`🔒 API Key protection: ${API_KEY ? 'enabled' : 'disabled'}`);
    console.log(`⚡ Rate limit: ${RATE_LIMIT_PER_MINUTE} requests/minute`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
};

start();
