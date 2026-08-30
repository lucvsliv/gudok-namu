import React, { useState, useRef } from 'react';
import { StyleSheet, View, Text, TouchableOpacity, SafeAreaView } from 'react-native';
import { WebView } from 'react-native-webview';
import axios from 'axios';

export default function App() {
  const webViewRef = useRef(null);
  const [isAiRunning, setIsAiRunning] = useState(false);
  const [logs, setLogs] = useState([]);

  const addLog = (msg) => {
    setLogs(prev => [...prev, msg].slice(-5));
  };

  const INJECTED_EXTRACT_DOM = `
    (function() {
      const elements = Array.from(document.querySelectorAll('button, a, [role="button"], [role="link"], input'));
      const interactables = elements.map((el, index) => {
        const id = 'ai-' + index;
        if (!el.hasAttribute('data-ai-node')) {
          el.setAttribute('data-ai-node', id);
        }
        return {
          id: id,
          tag: el.tagName,
          text: (el.innerText || el.textContent || '').trim().substring(0, 100),
          href: el.href || el.getAttribute('href') || ''
        };
      }).filter(e => e.text || e.href);
      
      window.ReactNativeWebView.postMessage(JSON.stringify({
        type: 'DOM_DUMP',
        url: window.location.href,
        html: JSON.stringify(interactables)
      }));
    })();
    true;
  `;

  const handleStartAI = () => {
    if (!webViewRef.current) return;
    setIsAiRunning(true);
    addLog('AI Agent Started. Extracting DOM...');
    webViewRef.current.injectJavaScript(INJECTED_EXTRACT_DOM);
  };

  const handleMessage = async (event) => {
    try {
      const data = JSON.parse(event.nativeEvent.data);

      if (data.type === 'DOM_DUMP' && isAiRunning) {
        addLog('DOM Extracted. Sending to AI API...');

        const apiUrl = 'https://wide-readers-obey.loca.lt/api/agent/dom-action';

        try {
          const res = await axios.post(apiUrl, {
            url: data.url,
            dom_html: data.html,
            goal: '유튜브 프리미엄 해지(멤버십 취소)를 진행해줘. 설문조사 등 방어 로직은 무시하고 취소 단계로 넘어가.'
          }, {
            headers: {
              'Bypass-Tunnel-Reminder': 'true'
            }
          });

          const result = res.data;
          addLog(`AI Response: ${result.action} (${result.reason})`);

          if (result.action === 'click' && result.targetId) {
            addLog(`Clicking element: ${result.targetId}`);
            const injectClick = `
              (function() {
                const el = document.querySelector('[data-ai-node="${result.targetId}"]');
                if (el) {
                  const eventOptions = { bubbles: true, cancelable: true, view: window };
                  el.dispatchEvent(new MouseEvent('mousedown', eventOptions));
                  el.dispatchEvent(new MouseEvent('mouseup', eventOptions));
                  el.dispatchEvent(new MouseEvent('click', eventOptions));
                  if (el.tagName === 'A' && el.href && el.href.startsWith('http')) {
                    window.location.href = el.href;
                  }
                } else {
                  window.ReactNativeWebView.postMessage(JSON.stringify({ type: 'ERROR', message: 'Element not found' }));
                }
              })();
              true;
            `;
            webViewRef.current.injectJavaScript(injectClick);

            setTimeout(() => {
              if (isAiRunning) {
                addLog('Extracting next DOM...');
                webViewRef.current.injectJavaScript(INJECTED_EXTRACT_DOM);
              }
            }, 3000);
          } else if (result.action === 'finish') {
            addLog('🎉 AI Goal Achieved: Finished!');
            setIsAiRunning(false);
          } else {
            addLog('No click action from AI. Stopping loop.');
            setIsAiRunning(false);
          }
        } catch (apiErr) {
          addLog('API Error: ' + apiErr.message);
          setIsAiRunning(false);
        }
      }
    } catch (e) {
      console.log('Error parsing message', e);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>SubPilot AI Agent</Text>
        <TouchableOpacity
          style={[styles.button, isAiRunning && styles.buttonDisabled]}
          onPress={handleStartAI}
          disabled={isAiRunning}
        >
          <Text style={styles.buttonText}>{isAiRunning ? 'AI 작동 중...' : 'AI 해지 시작'}</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.logsContainer}>
        {logs.map((l, i) => (
          <Text key={i} style={styles.logText}>- {l}</Text>
        ))}
      </View>

      <WebView
        ref={webViewRef}
        source={{ uri: 'https://www.youtube.com/paid_memberships' }}
        style={styles.webview}
        onMessage={handleMessage}
        userAgent="Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1"
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  header: { padding: 16, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#eee' },
  title: { fontSize: 18, fontWeight: 'bold' },
  button: { backgroundColor: '#14351A', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 8 },
  buttonDisabled: { backgroundColor: '#9ca3af' },
  buttonText: { color: 'white', fontWeight: 'bold' },
  logsContainer: { backgroundColor: '#f3f4f6', padding: 10, height: 100 },
  logText: { fontSize: 11, color: '#4b5563', marginBottom: 2 },
  webview: { flex: 1 }
});
