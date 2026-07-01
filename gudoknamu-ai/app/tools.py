import os
import requests
from langchain.tools import tool
from dotenv import load_dotenv
import json

load_dotenv()

CORE_API_URL = os.getenv("CORE_API_URL", "http://localhost:8080")
INTERNAL_API_KEY = os.getenv("INTERNAL_API_KEY", "gudoknamu-secret-key")

@tool
def get_user_subscriptions(email: str) -> str:
    """
    Fetches the list of subscriptions for a given user email.
    """
    headers = {
        "X-Internal-API-Key": INTERNAL_API_KEY
    }
    try:
        response = requests.get(f"{CORE_API_URL}/api/internal/subscriptions/{email}", headers=headers)
        if response.status_code == 200:
            return str(response.json())
        else:
            return f"Error: Unable to fetch subscriptions (Status: {response.status_code})"
    except Exception as e:
        return f"Error: {str(e)}"

@tool
def cancel_subscription(subscription_id: int) -> str:
    """
    Cancels a subscription by its ID.
    Use this when the user asks to cancel, unsubscribe, or stop a specific service.
    """
    headers = {
        "X-Internal-API-Key": INTERNAL_API_KEY
    }
    params = {
        "status": "CANCELLED"
    }
    try:
        response = requests.patch(
            f"{CORE_API_URL}/api/internal/subscriptions/{subscription_id}/status",
            headers=headers,
            params=params
        )
        if response.status_code == 200:
            return f"Successfully cancelled subscription ID {subscription_id}."
        else:
            return f"Error: Unable to cancel subscription (Status: {response.status_code})"
    except Exception as e:
        return f"Error: {str(e)}"

@tool
def reactivate_subscription(subscription_id: int) -> str:
    """
    Reactivates a cancelled subscription by its ID, changing its status back to ACTIVE.
    Use this when the user asks to resume, reactivate, or un-cancel a subscription.
    """
    headers = {
        "X-Internal-API-Key": INTERNAL_API_KEY
    }
    params = {
        "status": "ACTIVE"
    }
    try:
        response = requests.patch(
            f"{CORE_API_URL}/api/internal/subscriptions/{subscription_id}/status",
            headers=headers,
            params=params
        )
        if response.status_code == 200:
            return f"Successfully reactivated subscription ID {subscription_id}."
        else:
            return f"Error: Unable to reactivate subscription (Status: {response.status_code})"
    except Exception as e:
        return f"Error: {str(e)}"

@tool
def add_subscription(email: str, service_name: str, amount: float, billing_cycle: str, start_date: str, category: str = None) -> str:
    """
    Adds a new subscription to the user's account.
    - email: the user's email
    - service_name: name of the service (e.g. Netflix, YouTube Premium)
    - amount: the billing amount
    - billing_cycle: one of 'MONTHLY', 'YEARLY', 'WEEKLY'
    - start_date: the next billing date or start date in 'YYYY-MM-DD' format
    - category: optional category (e.g. 'Entertainment', 'Shopping')
    """
    headers = {
        "X-Internal-API-Key": INTERNAL_API_KEY,
        "Content-Type": "application/json"
    }
    payload = {
        "serviceName": service_name,
        "amount": amount,
        "billingCycle": billing_cycle,
        "startDate": start_date,
        "category": category,
        "currency": "KRW"
    }
    try:
        response = requests.post(f"{CORE_API_URL}/api/internal/subscriptions/{email}", headers=headers, json=payload)
        if response.status_code == 200:
            return f"Successfully added subscription for {service_name}."
        else:
            return f"Error: Unable to add subscription (Status: {response.status_code}, Response: {response.text})"
    except Exception as e:
        return f"Error: {str(e)}"

@tool
def analyze_transactions(transactions_json: str) -> str:
    """
    Analyzes a list of financial transactions to identify potential subscriptions.
    Input should be a JSON string of transactions.
    """
    # This tool will be used by the agent to structure the detection logic
    # In practice, we might just call the LLM directly for this specific task
    return f"Analyzed transactions: {transactions_json}"

@tool
def update_subscription(subscription_id: int, service_name: str, amount: float, billing_cycle: str, start_date: str, category: str = None) -> str:
    """
    Updates an existing subscription.
    - subscription_id: ID of the subscription
    - service_name: name of the service
    - amount: the billing amount
    - billing_cycle: one of 'MONTHLY', 'YEARLY', 'WEEKLY'
    - start_date: the next billing date or start date in 'YYYY-MM-DD' format
    - category: optional category
    """
    headers = {
        "X-Internal-API-Key": INTERNAL_API_KEY,
        "Content-Type": "application/json"
    }
    payload = {
        "serviceName": service_name,
        "amount": amount,
        "billingCycle": billing_cycle,
        "startDate": start_date,
        "category": category,
        "currency": "KRW"
    }
    try:
        response = requests.put(
            f"{CORE_API_URL}/api/internal/subscriptions/{subscription_id}",
            headers=headers,
            json=payload
        )
        if response.status_code == 200:
            return f"Successfully updated subscription ID {subscription_id}."
        else:
            return f"Error: Unable to update subscription (Status: {response.status_code}, Response: {response.text})"
    except Exception as e:
        return f"Error: {str(e)}"

@tool
def delete_subscription(subscription_id: int) -> str:
    """
    Deletes a subscription completely from the user's records.
    Use this when the user says they don't use it at all or wants to remove the history entirely.
    """
    headers = {
        "X-Internal-API-Key": INTERNAL_API_KEY
    }
    try:
        response = requests.delete(
            f"{CORE_API_URL}/api/internal/subscriptions/{subscription_id}",
            headers=headers
        )
        if response.status_code == 200:
            return f"Successfully deleted subscription ID {subscription_id}."
        else:
            return f"Error: Unable to delete subscription (Status: {response.status_code})"
    except Exception as e:
        return f"Error: {str(e)}"

def detect_subscriptions_logic(transactions: list) -> list:
    """
    Directly uses the LLM to filter subscriptions from transactions.
    This is a helper function, not a tool.
    """
    from langchain_openai import ChatOpenAI
    from langchain.schema import HumanMessage
    
    api_key = os.getenv("OPENAI_API_KEY")
    llm = ChatOpenAI(model="gpt-4o-mini", openai_api_key=api_key)
    
    prompt = f"""
    당신은 금융 전문가 AI입니다. 다음 한국 은행/카드 거래 내역을 분석하여 정기 구독 결제를 식별하세요.
    
    가이드라인:
    1. 가맹점 이름 중에서 넷플릭스, 유튜브, 스포티파이, 쿠팡, 어도비 등 알려진 구독 서비스를 찾으세요.
    2. 정기적인 패턴 식별: 동일한 가맹점에서 비슷한 금액이 약 30일 간격으로 여러 번 나타나는지 확인하세요.
    3. 'Entertainment', 'Shopping', 'Utilities', 'Food', 'Music', 'Education', 'Other' 중 하나로 카테고리를 분류하세요.
    4. 일회성 이체, ATM 출금, 또는 일반 상점 구매 내역은 무시하세요.
    
    거래 내역 데이터:
    {json.dumps(transactions, ensure_ascii=False)}
    
    출력 형식:
    오직 JSON 객체 배열만 반환하세요. 예시:
    [
      {{"name": "넷플릭스", "category": "Entertainment", "amount": 14500}},
      {{"name": "쿠팡 와우", "category": "Shopping", "amount": 4990}}
    ]
    
    추가 텍스트나 마크다운 코드 블록 없이 오직 JSON 배열만 반환하세요.
    """
    
    response = llm.invoke([HumanMessage(content=prompt)])
    content = response.content.strip()
    
    # Clean up markdown if present
    if content.startswith("```json"):
        content = content[7:-3].strip()
    elif content.startswith("```"):
        content = content[3:-3].strip()
        
    try:
        return json.loads(content)
    except:
        return []

def analyze_screenshot_logic(base64_image: str) -> list:
    """
    Uses GPT-4o-mini with vision to identify subscriptions from a bank statement screenshot.
    """
    from langchain_openai import ChatOpenAI
    from langchain_core.messages import HumanMessage
    
    api_key = os.getenv("OPENAI_API_KEY")
    # GPT-4o-mini supports vision
    llm = ChatOpenAI(model="gpt-4o-mini", openai_api_key=api_key)
    
    message = HumanMessage(
        content=[
            {"type": "text", "text": """
                이 이미지는 사용자의 은행/카드 결제 내역 스크린샷입니다.
                당신의 목표는 이 중에서 "정기 구독 서비스"와 "월정액 멤버십" 결제 내역을 찾아내는 것입니다.
                
                [추출 대상 (무조건 포함)]
                - 넷플릭스, 유튜브, 스포티파이, 통신비 등 명확한 정기 결제
                - 쿠팡와우, 네이버플러스 등 쇼핑 멤버십
                - 구글 플레이, 애플 앱스토어 등 정기결제 가능성이 있는 내역
                - **(중요) 구독인지 파악하기 애매한 결제 내역도 일단 모두 추출하세요. 최종 선택은 사용자가 직접 할 것입니다.**
                
                [제외 대상 (절대 포함 금지)]
                - '네이버페이', '카카오페이', '토스페이', '쿠팡페이' 등 이름이 '페이'로 끝나는 단순 간편결제 내역.
                - 캐시백, 이자, 할인, 송금, 출금 등 실제 결제가 아닌 내역.
                - 편의점, 식당, 동네 마트 등 명백한 오프라인 일회성 소비.
                - 금액이 100원 이하인 테스트 결제 (예: 1원 송금).
                
                해당되는 내역만 골라서 아래 정보와 함께 JSON 배열로 반환하세요.
                1. name: 결제처 이름.
                2. amount: 결제 금액 (숫자만).
                3. category: 'Entertainment', 'Shopping', 'Utilities', 'Food', 'Music', 'Education', 'Other' 중 선택.
                4. billing_date: 결제일 (날짜에서 '일(Day)'만 추출, 숫자만. 예: 15일이면 15. 파악할 수 없으면 1로 설정).
                
                오직 JSON만 반환하세요.
                예시: [{"name": "구글페이먼트코리아", "amount": 14900, "category": "Entertainment", "billing_date": 12}, {"name": "애매한결제내역", "amount": 5000, "category": "Other", "billing_date": 25}]
            """},
            {
                "type": "image_url",
                "image_url": {"url": f"data:image/jpeg;base64,{base64_image}"},
            },
        ]
    )
    
    try:
        response = llm.invoke([message])
        content = response.content.strip()
        print(f"[DEBUG] AI Vision Raw Response: {content}")
        
        # Clean up markdown if present
        if content.startswith("```json"):
            content = content[7:-3].strip()
        elif content.startswith("```"):
            content = content[3:-3].strip()
            
        return json.loads(content)
    except Exception as e:
        print(f"Vision analysis error: {e}")
        return []
