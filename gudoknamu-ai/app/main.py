import os
from fastapi import FastAPI, HTTPException, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from typing import Optional, List
import base64
import json
from langchain_openai import ChatOpenAI
from langchain_core.messages import HumanMessage, AIMessage
from dotenv import load_dotenv

from app.dom_agent import analyze_dom_for_action

from app.tools import get_user_subscriptions, cancel_subscription, detect_subscriptions_logic, analyze_screenshot_logic
from langchain.agents import AgentExecutor, create_tool_calling_agent
from langchain_core.prompts import ChatPromptTemplate

load_dotenv()

from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="구독나무 AI Agent")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Allow all for development
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class ChatMessagePayload(BaseModel):
    role: str
    content: str

class ChatRequest(BaseModel):
    message: str
    user_email: str
    base64_image: Optional[str] = None
    history: Optional[List[ChatMessagePayload]] = []



@app.get("/")
async def root():
    return {"message": "구독나무 AI Agent is running"}

from app.agent import build_graph

# Compile the graph once when the app starts
graph = build_graph()

@app.post("/chat/stream")
async def chat_stream(request: ChatRequest):
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key or api_key == "your_openai_api_key_here":
        raise HTTPException(status_code=500, detail="OpenAI API Key not configured")
    
    langchain_messages = []
    
    if request.history:
        for msg in request.history:
            if msg.role == "user":
                langchain_messages.append(HumanMessage(content=msg.content))
            elif msg.role == "assistant":
                langchain_messages.append(AIMessage(content=msg.content))

    if request.base64_image:
        content = [
            {"type": "text", "text": request.message},
            {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{request.base64_image}"}}
        ]
        langchain_messages.append(HumanMessage(content=content))
    else:
        langchain_messages.append(HumanMessage(content=request.message))
        
    initial_state = {
        "messages": langchain_messages,
        "user_email": request.user_email
    }
    
    async def event_generator():
        try:
            config = {"recursion_limit": 10}
            async for event in graph.astream_events(initial_state, config=config, version="v2"):
                if event["event"] == "on_chat_model_stream":
                    chunk = event["data"]["chunk"]
                    if hasattr(chunk, "content") and chunk.content:
                        data = json.dumps({"chunk": chunk.content})
                        yield f"data: {data}\n\n"
            yield "data: [DONE]\n\n"
        except Exception as e:
            import traceback
            traceback.print_exc()
            data = json.dumps({"error": str(e)})
            yield f"data: {data}\n\n"
            
    return StreamingResponse(event_generator(), media_type="text/event-stream")

@app.post("/analyze-screenshot")
async def analyze_screenshot(file: UploadFile = File(...)):
    try:
        contents = await file.read()
        # Convert to base64 for LLM
        base64_image = base64.b64encode(contents).decode('utf-8')
        
        results = analyze_screenshot_logic(base64_image)
        return {"subscriptions": results}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

class DomActionRequest(BaseModel):
    url: str
    dom_html: str
    goal: str

@app.post("/api/agent/dom-action")
async def dom_action(request: DomActionRequest):
    try:
        result = analyze_dom_for_action(request.url, request.dom_html, request.goal)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
