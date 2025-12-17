import 'dotenv/config';

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-pro';
const TIMEOUT_MS = 30000; // 30 seconds

/**
 * Calls Google Gemini API to check grammar and return structured issues + rewritten text
 * @param {string} text - Input text to check
 * @returns {Promise<{language: string, issues: Array, rewritten: string}>}
 */
export async function grammarCheck(text) {
  // Define the JSON schema for structured output
  const responseSchema = {
    type: 'object',
    properties: {
      language: {
        type: 'string',
        enum: ['th', 'en', 'other'],
        description: 'Detected language of the input text'
      },
      issues: {
        type: 'array',
        items: {
          type: 'object',
          properties: {
            span: {
              type: 'string',
              description: 'The problematic word or phrase from the original text'
            },
            start: {
              type: 'integer',
              description: '0-based start index in the original text'
            },
            end: {
              type: 'integer',
              description: '0-based end index (exclusive) in the original text'
            },
            type: {
              type: 'string',
              enum: ['spelling', 'grammar', 'wording'],
              description: 'Type of issue detected'
            },
            suggestions: {
              type: 'array',
              items: {
                type: 'string'
              },
              description: 'List of suggested corrections'
            }
          },
          required: ['span', 'start', 'end', 'type', 'suggestions']
        }
      },
      rewritten: {
        type: 'string',
        description: 'The fully corrected version of the input text'
      }
    },
    required: ['language', 'issues', 'rewritten']
  };

  // Build the prompt
  const userPrompt = `Analyze the following text for grammar, spelling, and wording issues. Detect the language, identify all issues with their exact character positions (0-based, [start, end)), and provide a corrected version.

Input text:
${text}

Return a JSON response with:
1. "language": detected language code (th/en/other)
2. "issues": array of objects with span, start, end, type, and suggestions
3. "rewritten": the fully corrected text

Be precise with character positions and maintain the original meaning.`;

  const requestBody = {
    contents: [
      {
        role: 'user',
        parts: [
          { text: userPrompt },
        ],
      },
    ],
    generationConfig: {
      temperature: 0.3,
      topK: 40,
      topP: 0.95,
      maxOutputTokens: 8192,
      responseMimeType: 'application/json',
      responseSchema: responseSchema, // Explicit schema for gemini-2.5-pro
    },
  };

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`;

  // Create abort controller for timeout
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);

  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    // Handle non-200 responses
    if (!response.ok) {
      const errorText = await response.text().catch(() => 'Unknown error');
      throw new Error(`Gemini API error (${response.status}): ${errorText}`);
    }

    const data = await response.json();

    // Extract JSON from response
    const candidates = data.candidates;
    if (!candidates || candidates.length === 0) {
      throw new Error('Gemini API returned no candidates');
    }

    const content = candidates[0].content;
    if (!content || !content.parts || content.parts.length === 0) {
      throw new Error('Gemini API returned empty content');
    }

    const jsonText = content.parts[0].text;

    // Parse the JSON safely
    let result;
    try {
      result = JSON.parse(jsonText);
    } catch (parseError) {
      // Log snippet for debugging
      const snippet = jsonText.substring(0, 200);
      throw new Error(`Gemini returned malformed JSON. Snippet: ${snippet}`);
    }

    // Validate result shape
    if (!result.language || !Array.isArray(result.issues) || typeof result.rewritten !== 'string') {
      throw new Error('Gemini response missing required fields (language, issues, rewritten)');
    }

    return {
      language: result.language,
      issues: result.issues,
      rewritten: result.rewritten,
    };

  } catch (error) {
    clearTimeout(timeoutId);

    // Handle abort/timeout
    if (error.name === 'AbortError') {
      throw new Error(`Gemini API timeout after ${TIMEOUT_MS}ms`);
    }

    // Re-throw with context
    throw error;
  }
}
