export const CATEGORY_MAP: Record<string, string> = {
  "Entertainment": "엔터테인먼트",
  "Shopping": "쇼핑/생활",
  "Utilities": "생활/편의",
  "Food": "식품/배달",
  "Music": "음악/스트리밍",
  "Education": "교육/학습",
  "Other": "기타"
};

export const CYCLE_MAP: Record<string, string> = {
  "MONTHLY": "매월",
  "YEARLY": "매년",
  "WEEKLY": "매주"
};

export const SERVICE_DOMAINS: Record<string, string> = {
  "Netflix": "netflix.com", "넷플릭스": "netflix.com",
  "YouTube Premium": "youtube.com", "유튜브 프리미엄": "youtube.com",
  "YouTube": "youtube.com", "유튜브": "youtube.com",
  "Coupang Wow": "coupang.com", "쿠팡 와우": "coupang.com",
  "Coupang": "coupang.com", "쿠팡": "coupang.com",
  "Spotify": "spotify.com", "스포티파이": "spotify.com",
  "Disney+": "disneyplus.com", "디즈니+": "disneyplus.com",
  "Tving": "tving.com", "티빙": "tving.com",
  "Wavve": "wavve.com", "웨이브": "wavve.com",
  "Apple Music": "music.apple.com", "애플 뮤직": "music.apple.com",
  "Apple TV+": "tv.apple.com", "애플 TV+": "tv.apple.com",
  "Adobe Creative Cloud": "adobe.com", "어도비": "adobe.com",
  "Microsoft 365": "microsoft.com", "마이크로소프트 365": "microsoft.com",
  "Naver Plus": "naver.com", "네이버 플러스 멤버십": "naver.com",
  "Naver": "naver.com", "네이버": "naver.com",
  "ChatGPT": "openai.com", "챗GPT": "openai.com",
  "Notion": "notion.so", "노션": "notion.so",
  "Slack": "slack.com", "슬랙": "slack.com"
};

export const SERVICE_NAME_MAP: Record<string, string> = {
  "Netflix": "넷플릭스",
  "YouTube Premium": "유튜브 프리미엄",
  "YouTube": "유튜브",
  "Coupang Wow": "쿠팡 와우",
  "Coupang": "쿠팡",
  "Spotify": "스포티파이",
  "Disney+": "디즈니+",
  "Tving": "티빙",
  "Wavve": "웨이브",
  "Apple Music": "애플 뮤직",
  "Apple TV+": "애플 TV+",
  "Adobe Creative Cloud": "어도비",
  "Microsoft 365": "마이크로소프트 365",
  "Naver Plus": "네이버 플러스",
  "ChatGPT": "챗GPT",
  "Notion": "노션",
  "Slack": "슬랙"
};

export const KEYWORD_DOMAIN_MAP: Record<string, string> = {
  "넷플릭스": "netflix.com",
  "netflix": "netflix.com",
  "유튜브": "youtube.com",
  "youtube": "youtube.com",
  "쿠팡": "coupang.com",
  "coupang": "coupang.com",
  "스포티파이": "spotify.com",
  "spotify": "spotify.com",
  "디즈니": "disneyplus.com",
  "disney": "disneyplus.com",
  "티빙": "tving.com",
  "tving": "tving.com",
  "웨이브": "wavve.com",
  "wavve": "wavve.com",
  "애플": "apple.com",
  "apple": "apple.com",
  "어도비": "adobe.com",
  "adobe": "adobe.com",
  "마이크로소프트": "microsoft.com",
  "microsoft": "microsoft.com",
  "네이버": "naver.com",
  "naver": "naver.com",
  "챗gpt": "openai.com",
  "chatgpt": "openai.com",
  "openai": "openai.com",
  "노션": "notion.so",
  "notion": "notion.so",
  "슬랙": "slack.com",
  "slack": "slack.com",
  "구글": "google.com",
  "google": "google.com",
  "리디": "ridibooks.com",
  "ridi": "ridibooks.com",
  "밀리": "millie.co.kr",
  "millie": "millie.co.kr",
  "멜론": "melon.com",
  "melon": "melon.com",
  "지니": "genie.co.kr",
  "genie": "genie.co.kr",
  "플로": "music-flo.com",
  "flo": "music-flo.com",
  "왓챠": "watcha.com",
  "watcha": "watcha.com",
  "클로드": "claude.ai",
  "claude": "claude.ai"
};

export const LOCAL_LOGOS: Record<string, string> = {
  "claude": "/logos/claude.png",
  "클로드": "/logos/claude.png",
  "disney": "/logos/disney.png",
  "디즈니": "/logos/disney.png",
  "netflix": "/logos/netflix.png",
  "넷플릭스": "/logos/netflix.png",
  "youtube": "/logos/youtube.png",
  "유튜브": "/logos/youtube.png",
  "apple": "/logos/apple.png",
  "애플": "/logos/apple.png",
  "coupang": "/logos/coupang.png",
  "쿠팡": "/logos/coupang.png",
  "chatgpt": "/logos/openai.png",
  "챗gpt": "/logos/openai.png",
  "openai": "/logos/openai.png",
  "오픈ai": "/logos/openai.png",
  "google": "/logos/google.png",
  "구글": "/logos/google.png",
  "제미나이": "/logos/google.png",
  "gemini": "/logos/google.png",
  "naver": "/logos/naver.png",
  "네이버": "/logos/naver.png"
};

export const getServiceLogo = (name: string) => {
  const lowerName = name.toLowerCase().replace(/\s+/g, '');

  for (const [key, path] of Object.entries(LOCAL_LOGOS)) {
    if (lowerName.includes(key)) {
      return path;
    }
  }

  return "";
};
