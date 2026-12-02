import OpenAI from "openai";
import { z } from "zod";

const requestSchema = z.object({
  topic: z.string().trim().max(120).optional(),
});

const suggestionsSchema = z.object({
  suggestions: z.array(z.string().trim().min(1).max(180)).length(3),
});

export async function POST(req: Request) {
  let body: unknown;

  try {
    body = await req.json();
  } catch {
    return Response.json(
      { success: false, message: "Request body must be valid JSON" },
      { status: 400 },
    );
  }

  const parsedBody = requestSchema.safeParse(body);
  if (!parsedBody.success) {
    return Response.json(
      { success: false, message: "Topic must be 120 characters or fewer" },
      { status: 400 },
    );
  }

  if (!process.env.OPENAI_API_KEY) {
    return Response.json(
      { success: false, message: "Message suggestions are unavailable" },
      { status: 503 },
    );
  }

  try {
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
    const response = await openai.responses.create({
      model: "gpt-4.1-mini",
      input: [
        {
          role: "system",
          content:
            "Create a list of three open-ended and engaging questions formatted as a single string. Each question should be separated by '||'. These questions are for an anonymous social media platform like Whisper, and should be suitable for a diverse audience. Avoid personal or sensitive topics, focusing instead on universal themes that enocourage friendly interaction. For example, you might ask about hobbies, favorite books or movies, travel experiences, or hypothetical scenarios. Ensure the questions are thought-provoking and invite users to share their opinions or experiences.",
        },
        {
          role: "user",
          content: `Topic: ${parsedBody.data.topic || "general conversation"}`,
        },
      ],
      text: {
        format: {
          type: "json_schema",
          name: "message_suggestions",
          strict: true,
          schema: {
            type: "object",
            properties: {
              suggestions: {
                type: "array",
                items: { type: "string" },
              },
            },
            required: ["suggestions"],
            additionalProperties: false,
          },
        },
      },
    });

    const suggestions = suggestionsSchema.parse(
      JSON.parse(response.output_text),
    );

    return Response.json({
      success: true,
      suggestions: suggestions.suggestions,
    });
  } catch (error) {
    console.error("Failed to generate message suggestions", error);
    return Response.json(
      { success: false, message: "Could not generate message suggestions" },
      { status: 502 },
    );
  }
}
