import os
from typing import TypedDict, Annotated, Sequence
import operator
from langchain_core.messages import BaseMessage, HumanMessage
from langgraph.graph import StateGraph, END
from langchain_openai import ChatOpenAI
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain.agents import create_tool_calling_agent, AgentExecutor
from pydantic import BaseModel, Field

from app.tools import get_user_subscriptions, cancel_subscription, reactivate_subscription, add_subscription, update_subscription, delete_subscription

# 1. Define State
class AgentState(TypedDict):
    messages: Annotated[Sequence[BaseMessage], operator.add]
    next: str
    user_email: str

# 2. Define Supervisor Router
class RouteResponse(BaseModel):
    next: str = Field(..., description="The next agent to route to: 'ManageAgent', 'AnalyzeAgent', 'ChatAgent', or 'FINISH'")

async def supervisor_node(state: AgentState):
    llm = ChatOpenAI(model="gpt-4o-mini", openai_api_key=os.getenv("OPENAI_API_KEY"), streaming=True)
    
    prompt = ChatPromptTemplate.from_messages([
        ("system", "당신은 사용자의 요청을 라우팅하는 슈퍼바이저입니다.\n"
                   "사용자는 자신의 구독 정보에 대해 질문하고 있습니다.\n"
                   "- 사용자가 구독을 '조회', '추가', '수정', '삭제', '취소/해지', '재활성화'하고 싶어하거나 관련 작업을 지시하면 무조건 'ManageAgent'로 라우팅하세요.\n"
                   "- 사용자가 단순히 구독 내역을 기반으로 소비 패턴을 분석해달라고 하거나, 결제 임박 알림에 대해 가성비나 '많이 사용했는지' 여부를 물어보는 등 상담만 요구한다면 'AnalyzeAgent'로 라우팅하세요.\n"
                   "- DB나 사용량과 관련 없는 일반적인 대화, 인사, 질문이라면 'ChatAgent'로 라우팅하세요.\n"
                   "- 요청이 완전히 해결되었다면 'FINISH'로 라우팅하세요."),
        MessagesPlaceholder(variable_name="messages"),
        ("system", "위의 대화를 바탕으로 다음에는 누가 행동해야 하나요? 'ManageAgent', 'AnalyzeAgent', 'ChatAgent', 또는 'FINISH' 중 하나로 대답하세요.")
    ])
    
    router_chain = prompt | llm.with_structured_output(RouteResponse)
    
    response = await router_chain.ainvoke({"messages": state["messages"]})
    return {"next": response.next}

def create_agent_node(agent_name: str, tools: list, system_prompt: str):
    async def agent_node(state: AgentState):
        llm = ChatOpenAI(model="gpt-4o-mini", openai_api_key=os.getenv("OPENAI_API_KEY"), streaming=True)
        
        prompt = ChatPromptTemplate.from_messages([
            ("system", system_prompt + "\n사용자의 이메일은 {user_email} 입니다. 도구를 사용할 때 이메일이 필요하다면 항상 이 이메일을 사용하세요."),
            MessagesPlaceholder(variable_name="messages"),
            ("placeholder", "{agent_scratchpad}")
        ])
        
        agent = create_tool_calling_agent(llm, tools, prompt)
        executor = AgentExecutor(agent=agent, tools=tools, verbose=True)
        
        response = await executor.ainvoke({
            "messages": state["messages"],
            "user_email": state.get("user_email", "unknown")
        })
        
        from langchain_core.messages import AIMessage
        return {"messages": [AIMessage(content=response["output"])]}
    
    return agent_node

# 3. Create Agents
manage_agent_node = create_agent_node(
    "ManageAgent", 
    [get_user_subscriptions, cancel_subscription, reactivate_subscription, add_subscription, update_subscription, delete_subscription],
    "당신은 사용자 구독을 관리하는 데이터베이스 매니저인 ManageAgent입니다. 당신의 임무는 구독을 조회하거나, 취소하거나 추가, 수정, 삭제, 재활성화하는 것입니다.\n"
    "명확한 규칙:\n"
    "- 추가(add_subscription): 사용자가 구독을 추가할 때 (ACTIVE)\n"
    "- 취소(cancel_subscription): 사용자가 구독을 '해지', '취소'하여 이번 달까지만 구독하고 다음 달부터 결제하지 않도록 할 때 (CANCELLED). 사용자가 '취소'나 '해지' 단어를 포함하여 명확히 말한 경우에만 사용하세요.\n"
    "- 재활성화(reactivate_subscription): 사용자가 취소(해지)했던 구독을 '다시 활성화해줘', '다시 쓸게', '재개해줘' 라고 할 때 취소 상태를 철회하고 다시 ACTIVE로 만들 때.\n"
    "- 수정(update_subscription): 구독 정보(결제일, 금액 등)를 수정할 때 (ACTIVE 유지)\n"
    "- 삭제(delete_subscription): 사용자가 '삭제해달라', '기록에서 지워달라', '아예 없애달라'며 내역 자체를 아예 목록에서 제거하길 원할 때 (DELETED). 활성화된(ACTIVE), 취소된(CANCELLED) 상태인 구독만 삭제할 수 있고, 사용자가 '삭제'를 원하면 반드시 이 도구를 호출하여 완전히 삭제하세요.\n"
    "구독 추가/수정/삭제 시 필수 규칙:\n"
    "1. 절대 모든 정보를 한 번에 묻지 마세요. 부족한 정보는 반드시 하나씩 차례대로 대화하듯 질문하세요.\n"
    "2. 필요한 모든 정보가 수집되더라도 절대 곧바로 도구를 호출하지 말고 최종 확인을 받으세요.\n"
    "3. 사용자가 동의(확인)했을 때만 도구를 호출하세요.\n"
    "4. [매우 중요] 시스템 내부적인 정보(예: '구독 ID가 필요합니다', '구독 ID를 찾겠습니다', '구독 ID는 25입니다')를 사용자에게 절대 말하지 마세요. 필요한 정보(ID 등)는 사용자 모르게 백그라운드에서 `get_user_subscriptions`를 호출해 찾아서 조용히 사용하고, 사용자에게는 '네, [서비스명]의 금액을 수정하겠습니다'와 같이 자연스럽게만 말하세요.\n"
    "5. 도구(add_subscription, update_subscription, cancel_subscription, reactivate_subscription, delete_subscription)가 성공적으로 실행되어 완료되었다면, 사용자에게 보내는 답변의 맨 마지막에 반드시 '[UPDATE_SUCCESS]' 라는 정확한 문자열을 포함하세요. (예: '정상적으로 재활성화되었습니다. [UPDATE_SUCCESS]') 이 토큰은 시스템이 팝업 알림을 띄우는 데 사용됩니다."
)

analyze_agent_node = create_agent_node(
    "AnalyzeAgent",
    [get_user_subscriptions],
    "당신은 사용자의 재무 건강을 지키는 '구독 다이어트 상담사(AnalyzeAgent)'입니다.\n"
    "당신은 절대 직접 구독을 취소/해지하거나 DB를 수정할 수 없습니다. 오직 데이터 조회 및 상담만 가능합니다.\n"
    "사용자가 결제 임박 알림을 받고 '별로 안 쓴 것 같다'거나 해지를 고민하는 경우 다음 워크플로우를 반드시 따르세요:\n"
    "1. 공감 및 질문하기: '잘 안 쓰시는데 돈이 나가는 건 아깝죠! 최근에 이 앱을 많이 사용하셨나요?' 라고 사용자에게 직접 물어보세요.\n"
    "2. 사용자 답변 기반 조언: 사용자가 '많이 안 썼다', '안 쓴다' 등으로 답하면 해지를 강력히 권유하고, '많이 썼다'고 하면 유지를 권장하세요. (사용량을 당신 스스로 임의 판단하지 마세요!)\n"
    "3. 행동 유도: 대화 끝에 사용자가 구독 해지/취소를 원하면, '구독 해지를 원하시면 \"해지해 줘\"라고 명확하게 말씀해 주세요. 처리해드리겠습니다.'라고 안내하여, 다음 대화에서 사용자가 명시적으로 ManageAgent에게 명령을 내릴 수 있도록 유도하세요.\n"
    "사용자의 구독 목록이 필요하면 `get_user_subscriptions` 도구를 사용해 확인하세요."
)

chat_agent_node = create_agent_node(
    "ChatAgent",
    [],
    "당신은 '구독나무' 서비스의 친절한 AI 어시스턴트입니다. 사용자의 인사나 일반적인 질문에 친절하고 자연스러운 한국어로 대답하세요."
)

# 4. Build Graph
def build_graph():
    workflow = StateGraph(AgentState)
    
    workflow.add_node("Supervisor", supervisor_node)
    workflow.add_node("ManageAgent", manage_agent_node)
    workflow.add_node("AnalyzeAgent", analyze_agent_node)
    workflow.add_node("ChatAgent", chat_agent_node)
    
    # Edges from Supervisor
    workflow.add_conditional_edges(
        "Supervisor",
        lambda x: x["next"],
        {
            "ManageAgent": "ManageAgent",
            "AnalyzeAgent": "AnalyzeAgent",
            "ChatAgent": "ChatAgent",
            "FINISH": END
        }
    )
    
    # After an agent acts, the turn is complete. We return to the user.
    workflow.add_edge("ManageAgent", END)
    workflow.add_edge("AnalyzeAgent", END)
    workflow.add_edge("ChatAgent", END)
    
    workflow.set_entry_point("Supervisor")
    
    return workflow.compile()
