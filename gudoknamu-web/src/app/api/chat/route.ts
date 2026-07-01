import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const { messages, userEmail: bodyEmail } = await req.json();
    const lastMessage = messages[messages.length - 1];

    const userEmail = bodyEmail || "test@example.com";

    const response = await fetch(`${process.env.AI_API_URL || "http://localhost:8000"}/chat`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message: lastMessage.content,
        user_email: userEmail,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      return NextResponse.json({ error: errorData.detail || "Failed to fetch from AI server" }, { status: response.status });
    }

    const data = await response.json();
    
    // Convert FastAPI response to Vercel AI SDK compatible stream or simple response
    // For now, we'll return a simple object that the SDK can handle
    // In a real scenario, we'd use Server-Sent Events from FastAPI
    return NextResponse.json({
        id: Date.now().toString(),
        role: "assistant",
        content: data.response
    });

  } catch (error: any) {
    console.error("Chat API error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
