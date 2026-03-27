


import React, { useState, useRef, useEffect, useCallback } from 'react';
import { CopilotMessage, Language, CopilotAction } from '../types';
import { MicrophoneIcon, PaperAirplaneIcon, CopilotIcon, ChevronDownIcon, PlusIcon, CogIcon, AgentIcon } from './Icons';

interface AICopilotPanelProps {
  language: Language;
  messages: CopilotMessage[];
  isLoading: boolean;
  isListening: boolean;
  currentTurn: { userInput: string; agentOutput: string } | null;
  onToggleListening: () => void;
  onSendTextMessage: (text: string) => void;
}

const ResizeIcon: React.FC<{className?: string}> = ({className}) => (
    <svg className={className} fill="none" viewBox="0 0 10 10" stroke="currentColor" strokeOpacity="0.7">
        <path strokeLinecap="round" strokeWidth="1.5" d="M8 2 L2 8"></path>
    </svg>
)

const Message: React.FC<{ msg: CopilotMessage }> = ({ msg }) => {
    if (msg.type === 'action_log' && msg.action) {
        return (
            <div className="flex justify-center">
                <div className="flex items-center gap-2 text-xs text-neutral-400 bg-neutral-800/50 px-3 py-1.5 rounded-lg">
                    <CogIcon className="h-4 w-4 text-amber-400 animate-spin" style={{ animationDuration: '3s' }}/>
                    <span>{msg.action.explanation}</span>
                </div>
            </div>
        );
    }
    
    if (msg.role === 'system') {
        return (
             <div className="flex justify-center">
                <div className="text-xs text-neutral-500 italic px-3 py-1.5 rounded-lg">
                    {msg.content}
                </div>
            </div>
        )
    }

    return (
        <div className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div className={`p-3 rounded-lg max-w-xs group relative ${msg.role === 'user' ? 'bg-amber-500 text-black' : 'bg-neutral-800 text-neutral-200'}`}>
              {msg.content && <p className="text-sm whitespace-pre-wrap">{msg.content}</p>}
            </div>
        </div>
    );
};


export const AICopilotPanel: React.FC<AICopilotPanelProps> = ({
  language,
  messages,
  isLoading,
  isListening,
  currentTurn,
  onToggleListening,
  onSendTextMessage,
}) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const [inputText, setInputText] = useState('');
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(scrollToBottom, [messages, currentTurn]);
  
  // Auto-resize textarea
  useEffect(() => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      const scrollHeight = textarea.scrollHeight;
      textarea.style.height = `${scrollHeight}px`;
    }
  }, [inputText]);

  const handleSend = () => {
      if (inputText.trim()) {
          onSendTextMessage(inputText);
          setInputText('');
      }
  };
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          handleSend();
      }
  };

  return (
    <div className="h-full flex flex-col">
      <div className="flex-1 overflow-y-auto pr-2 -mr-2 space-y-4">
        {messages.map((msg) => <Message key={msg.id} msg={msg} />)}
        
        {currentTurn && (
          <div className="space-y-4">
            {currentTurn.userInput && (
                <div className="flex justify-end">
                    <div className="p-3 rounded-lg max-w-xs bg-amber-500/70 text-black/80">
                         <p className="text-sm whitespace-pre-wrap italic">{currentTurn.userInput}</p>
                    </div>
                </div>
            )}
            {currentTurn.agentOutput && (
                <div className="flex justify-start">
                     <div className="p-3 rounded-lg max-w-xs bg-neutral-800/70 text-neutral-200/80">
                         <p className="text-sm whitespace-pre-wrap italic">{currentTurn.agentOutput}</p>
                    </div>
                </div>
            )}
          </div>
        )}
        {isLoading && !currentTurn && (
          <div className="flex justify-start">
             <div className="p-3 rounded-lg bg-neutral-800 text-neutral-200">
                <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-amber-400 rounded-full animate-pulse"></div>
                    <div className="w-2 h-2 bg-amber-400 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                    <div className="w-2 h-2 bg-amber-400 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
                </div>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="pt-4 flex-shrink-0 flex items-end gap-2">
        <textarea
            ref={textareaRef}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={language === 'vi' ? 'Ra lệnh cho Copilot...' : 'Command your Copilot...'}
            className="flex-1 bg-neutral-700/50 rounded-lg p-2.5 pr-4 resize-none border border-transparent focus:border-amber-500 focus:ring-0 text-sm"
            rows={1}
            style={{ maxHeight: '80px' }}
        />
        <button
            type="button"
            onClick={inputText.trim() ? handleSend : onToggleListening}
            disabled={isLoading && !isListening && !inputText.trim()}
            className={`w-11 h-11 rounded-full flex items-center justify-center transition-all duration-300 relative flex-shrink-0 ${
                isListening 
                    ? 'bg-red-600 text-white' 
                    : inputText.trim() 
                        ? 'bg-amber-500 text-black' 
                        : 'bg-neutral-700 text-neutral-300 hover:bg-neutral-600'
            } disabled:opacity-50 disabled:cursor-not-allowed`}
            title={inputText.trim() ? (language === 'vi' ? 'Gửi' : 'Send') : (language === 'vi' ? 'Nói' : 'Speak')}
        >
            {isListening && (
                <span className="absolute inset-0 rounded-full bg-red-500/50 animate-pulse" style={{ animationDuration: '1.5s' }}></span>
            )}
            {inputText.trim() ? (
                <PaperAirplaneIcon className="h-5 w-5" />
            ) : (
                <MicrophoneIcon className="h-5 w-5" />
            )}
        </button>
      </div>
    </div>
  );
};

interface AIAgentSidePanelProps {
  language: Language;
  isOpen: boolean;
  onToggle: () => void;
  messages: CopilotMessage[];
  isLoading: boolean;
  isListening: boolean;
  currentTurn: { userInput: string; agentOutput: string } | null;
  onToggleListening: () => void;
  onResetChat: () => void;
  onSendTextMessage: (text: string) => void;
}

const MIN_WIDTH = 320;
const MIN_HEIGHT = 400;


export const AIAgentSidePanel: React.FC<AIAgentSidePanelProps> = ({
  language,
  isOpen,
  onToggle,
  messages,
  isLoading,
  isListening,
  currentTurn,
  onToggleListening,
  onResetChat,
  onSendTextMessage,
}) => {
  const [size, setSize] = useState({ width: 380, height: 550 });
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  
  const dragInfo = useRef({ isDragging: false, startX: 0, startY: 0, initialOffsetX: 0, initialOffsetY: 0 });
  const resizeInfo = useRef({ isResizing: false, startX: 0, startY: 0, initialWidth: 0, initialHeight: 0, initialOffsetX: 0, initialOffsetY: 0 });
  
  const handleDragMouseDown = (e: React.MouseEvent<HTMLElement>) => {
    if (e.button !== 0 || window.innerWidth < 768) return;
    e.preventDefault();
    dragInfo.current = {
      isDragging: true,
      startX: e.clientX,
      startY: e.clientY,
      initialOffsetX: offset.x,
      initialOffsetY: offset.y,
    };
  };
  
  const handleResizeMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0 || window.innerWidth < 768) return;
    e.preventDefault();
    e.stopPropagation();
    resizeInfo.current = {
      isResizing: true,
      startX: e.clientX,
      startY: e.clientY,
      initialWidth: size.width,
      initialHeight: size.height,
      initialOffsetX: offset.x,
      initialOffsetY: offset.y,
    };
  };
  
  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (dragInfo.current.isDragging) {
      const dx = e.clientX - dragInfo.current.startX;
      const dy = e.clientY - dragInfo.current.startY;
      setOffset({
        x: dragInfo.current.initialOffsetX + dx,
        y: dragInfo.current.initialOffsetY + dy,
      });
    } else if (resizeInfo.current.isResizing) {
      const dx = e.clientX - resizeInfo.current.startX;
      const dy = e.clientY - resizeInfo.current.startY;
      
      const newWidth = Math.max(MIN_WIDTH, resizeInfo.current.initialWidth - dx);
      const newHeight = Math.max(MIN_HEIGHT, resizeInfo.current.initialHeight - dy);
      
      const widthChange = resizeInfo.current.initialWidth - newWidth;
      const heightChange = resizeInfo.current.initialHeight - newHeight;

      setSize({ width: newWidth, height: newHeight });
      setOffset({
          x: resizeInfo.current.initialOffsetX + widthChange,
          y: resizeInfo.current.initialOffsetY + heightChange,
      });
    }
  }, []);
  
  const handleMouseUp = useCallback(() => {
    document.body.style.cursor = 'default';
    document.body.style.userSelect = 'auto';
    dragInfo.current.isDragging = false;
    resizeInfo.current.isResizing = false;
  }, []);
  
  useEffect(() => {
    const isInteracting = dragInfo.current.isDragging || resizeInfo.current.isResizing;
    if (isInteracting) {
      document.body.style.cursor = resizeInfo.current.isResizing ? 'nwse-resize' : 'grabbing';
      document.body.style.userSelect = 'none';
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [dragInfo.current.isDragging, resizeInfo.current.isResizing, handleMouseMove, handleMouseUp]);

  // Reset position and size when re-opened
  useEffect(() => {
      if (isOpen) {
          setOffset({ x: 0, y: 0 });
          setSize({ width: 380, height: 550 });
      }
  }, [isOpen]);

  if (!isOpen) {
    return (
      <button
        onClick={onToggle}
        className="fixed bottom-20 md:bottom-6 right-6 z-40 bg-amber-500 text-black rounded-full px-4 py-3 shadow-lg hover:bg-amber-600 transition-transform hover:scale-110 animate-fade-in flex items-center gap-2"
        title={language === 'vi' ? 'Mở AI Copilot' : 'Open AI Copilot'}
      >
        <CopilotIcon className="h-6 w-6" />
        <span className="font-semibold text-sm">{language === 'vi' ? '[AI Copilot]' : '[AI Copilot]'}</span>
      </button>
    );
  }

  return (
    <div 
        className="fixed inset-0 md:inset-auto md:bottom-6 md:right-6 z-40 bg-neutral-900/80 backdrop-blur-md rounded-t-lg md:rounded-lg shadow-2xl border border-neutral-700 flex flex-col animate-slide-in-up md:animate-slide-in-right"
        style={{
            width: `min(${size.width}px, 100vw)`,
            height: `min(${size.height}px, 80vh)`,
            transform: `translate(${offset.x}px, ${offset.y}px)`,
        }}
    >
      <div 
        onMouseDown={handleResizeMouseDown}
        className="absolute top-0 left-0 p-2 cursor-nwse-resize text-neutral-600 hover:text-white transition-colors z-20 hidden md:block"
        title={language === 'vi' ? 'Thay đổi kích thước' : 'Resize'}
      >
          <ResizeIcon className="w-3 h-3"/>
      </div>
      
      <header 
        className="flex items-center justify-between p-3 border-b border-neutral-800 flex-shrink-0 cursor-grab active:cursor-grabbing"
        onMouseDown={handleDragMouseDown}
      >
        <div className="flex items-center gap-3 pointer-events-none">
          <CopilotIcon className={`h-6 w-6 text-amber-400 ${isLoading ? 'animate-pulse' : ''}`} />
          <h2 className="text-lg font-bold text-white">{language === 'vi' ? 'AI Copilot' : 'AI Copilot'}</h2>
        </div>
        <div className="flex items-center gap-2">
            <button
                onClick={onResetChat}
                className="text-neutral-400 hover:text-white z-10 p-1.5 rounded-full hover:bg-neutral-700"
                title={language === 'vi' ? 'Trò chuyện mới' : 'New Chat'}
                onMouseDown={e => e.stopPropagation()}
            >
                <PlusIcon className="h-5 w-5" />
            </button>
            <button 
              onClick={onToggle} 
              className="text-neutral-400 hover:text-white z-10" 
              title={language === 'vi' ? 'Thu nhỏ' : 'Minimize'}
              onMouseDown={e => e.stopPropagation()} // Prevent drag from starting on button click
            >
                <ChevronDownIcon className="h-6 w-6" />
            </button>
        </div>
      </header>
      
      <div className="flex-1 flex flex-col overflow-hidden p-4">
        <AICopilotPanel
          language={language}
          messages={messages}
          isLoading={isLoading}
          isListening={isListening}
          currentTurn={currentTurn}
          onToggleListening={onToggleListening}
          onSendTextMessage={onSendTextMessage}
        />
      </div>
    </div>
  );
};
