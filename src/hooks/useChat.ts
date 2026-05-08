import { useState, useCallback, useRef } from 'react';
import { ChatMessage } from '../types';
import { sendChatMessage } from '../services/aiService';
import { saveChatHistory, loadChatHistory, clearChatHistory } from '../services/storageService';

function makeId(): string {
  return Math.random().toString(36).slice(2, 10);
}

export function useChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isTyping, setIsTyping] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const loadedRef = useRef(false);

  const loadHistory = useCallback(async () => {
    if (loadedRef.current) return;
    loadedRef.current = true;
    const history = await loadChatHistory();
    setMessages(history as ChatMessage[]);
  }, []);

  const sendMessage = useCallback(async (
    text: string,
    imageBase64?: string,
    imageMimeType?: string,
    imageUri?: string,
  ) => {
    if (!text.trim() && !imageBase64) return;
    setError(null);

    const userMsg: ChatMessage = {
      id: makeId(),
      role: 'user',
      content: text,
      timestamp: Date.now(),
      hasImage: !!imageBase64,
      imageUri,
    };

    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    await saveChatHistory(newMessages);

    setIsTyping(true);
    try {
      const reply = await sendChatMessage(newMessages, imageBase64, imageMimeType);
      const assistantMsg: ChatMessage = {
        id: makeId(),
        role: 'assistant',
        content: reply,
        timestamp: Date.now(),
      };
      const finalMessages = [...newMessages, assistantMsg];
      setMessages(finalMessages);
      await saveChatHistory(finalMessages);
    } catch (err: any) {
      setError(err?.message ?? 'Failed to get response');
    } finally {
      setIsTyping(false);
    }
  }, [messages]);

  const clearChat = useCallback(async () => {
    setMessages([]);
    setError(null);
    await clearChatHistory();
    loadedRef.current = false;
  }, []);

  return {
    messages,
    isTyping,
    error,
    loadHistory,
    sendMessage,
    clearChat,
  };
}
