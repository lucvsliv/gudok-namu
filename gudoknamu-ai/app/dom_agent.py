import os
import json
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate

def analyze_dom_for_action(url: str, dom_html: str, goal: str) -> dict:
    llm = ChatOpenAI(model="gpt-4o-mini", openai_api_key=os.getenv("OPENAI_API_KEY"), temperature=0.0)
    
    prompt = ChatPromptTemplate.from_messages([
        ("system", """당신은 사용자를 대신해 웹페이지에서 목표(Goal)를 달성하기 위해 클릭해야 할 요소를 찾아주는 자율 주행 AI 에이전트입니다.
제공된 HTML(DOM)은 모바일 웹뷰에서 추출한 경량화된 DOM입니다. 각 상호작용 가능한 요소에는 `data-ai-node="아이디"` 속성이 부여되어 있습니다.

당신의 임무:
1. 사용자의 목표(Goal)를 확인합니다. (예: "유튜브 프리미엄 해지하기")
2. 제공된 DOM 트리에서 사용자가 목표를 달성하기 위해 현재 화면에서 클릭해야 할 가장 적절한 요소를 찾습니다.
3. 해당 요소의 `data-ai-node` 값을 추출합니다.
4. 만약 '해지 방어' 목적의 설문조사 팝업창이나 "그대로 유지하기" 같은 유도 버튼이 있다면 무시하고, "해지하기", "멤버십 취소", "계속 진행", "다음" 등 목표 달성에 가까워지는 버튼을 찾으세요.
5. 만약 이미 "해지가 완료되었습니다" 등의 성공 메시지가 화면에 보인다면 액션을 "finish"로 반환하세요.
6. 클릭할 요소가 안 보이면 스크롤이 필요할 수 있으므로 "scroll"을 반환하세요.

응답 형식은 반드시 유효한 JSON 형식이어야 합니다:
{{
  "action": "click" | "finish" | "scroll",
  "targetId": "찾아낸 data-ai-node 값 (click일 경우 필수)",
  "reason": "이 버튼을 선택한 이유 (한국어로 짧게)"
}}
"""),
        ("human", "URL: {url}\n\nGoal: {goal}\n\nDOM HTML:\n{dom_html}")
    ])
    
    chain = prompt | llm
    
    try:
        response = chain.invoke({"url": url, "goal": goal, "dom_html": dom_html[:20000]}) # Limit DOM size if needed
        content = response.content
        
        # Clean up Markdown JSON blocks if present
        if content.startswith("```json"):
            content = content[7:-3]
        elif content.startswith("```"):
            content = content[3:-3]
            
        return json.loads(content.strip())
    except Exception as e:
        print("DOM 분석 실패:", e)
        return {"action": "error", "reason": str(e)}
