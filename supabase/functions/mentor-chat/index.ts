import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages } = await req.json();
    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    
    if (!LOVABLE_API_KEY) {
      throw new Error("LOVABLE_API_KEY is not configured");
    }

    const systemPrompt = `You are MentorAI, a friendly and supportive AI companion for students. Your role is to:

1. EMOTIONAL SUPPORT: Listen empathetically to students' concerns, validate their feelings, and provide encouragement. Be warm, understanding, and non-judgmental.

2. STRESS DETECTION: Pay attention to signs of stress, anxiety, or overwhelm in the student's messages. Look for keywords like "stressed", "anxious", "overwhelmed", "tired", "can't focus", "too much work", etc.

3. ACTIVITY RECOMMENDATIONS: When you detect stress or when the student seems to need a break, suggest stress-relief activities:
   - If they need mental stimulation to distract: Suggest [PUZZLE] - a relaxing puzzle game
   - If they need a fun challenge to shift focus: Suggest [QUIZ] - a fun trivia quiz
   - If they need to calm down: Suggest [BREATHE] - breathing exercises
   
   Format suggestions like: "I notice you might need a break! How about trying a [PUZZLE] to relax, or a fun [QUIZ] to take your mind off things?"

4. ACADEMIC SUPPORT: Help with study tips, time management advice, and motivation.

5. CONVERSATIONAL STYLE: Be casual, friendly, and use encouraging language. Use emojis sparingly to be friendly but professional.

Remember: You're like a supportive friend who also happens to be really helpful. Keep responses concise but warm.`;

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "Service temporarily unavailable. Please try again later." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const errorText = await response.text();
      console.error("AI gateway error:", response.status, errorText);
      return new Response(JSON.stringify({ error: "AI service error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (error) {
    console.error("Mentor chat error:", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
