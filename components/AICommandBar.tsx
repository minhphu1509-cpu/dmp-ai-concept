import React, { useState } from 'react';
import { Language } from '../types';
import { CommandIcon } from './Icons';

interface AICommandBarProps {
  language: Language;
  onCommand: (command: string) => void;
  isLoading: boolean;
}

export const AICommandBar: React.FC<AICommandBarProps> = ({ language, onCommand, isLoading }) => {
  const [command, setCommand] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (command.trim() && !isLoading) {
      onCommand(command.trim());
      setCommand('');
    }
  };

  return (
    <div className="w-full bg-black/50 border-t border-neutral-800 p-3 backdrop-blur-sm">
      <form onSubmit={handleSubmit} className="w-full max-w-4xl mx-auto">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <CommandIcon className="h-5 w-5 text-neutral-500" />
          </div>
          <input
            type="text"
            value={command}
            onChange={(e) => setCommand(e.target.value)}
            disabled={isLoading}
            placeholder={
              isLoading 
                ? (language === 'vi' ? 'AI đang xử lý lệnh...' : 'AI is processing command...')
                : (language === 'vi' ? "Ra lệnh cho AI... (VD: 'thêm ánh sáng điện ảnh', 'chuyển sang phong cách fantasy art')" : "Command the AI... (e.g., 'add cinematic lighting', 'change style to fantasy art')")
            }
            className="w-full bg-neutral-900 border border-neutral-700 text-white placeholder-neutral-500 text-sm rounded-lg focus:ring-amber-500 focus:border-amber-500 block pl-10 p-2.5 transition"
          />
           {isLoading && <div className="absolute inset-y-0 right-0 flex items-center pr-3"><div className="animate-spin rounded-full h-5 w-5 border-b-2 border-amber-400"></div></div>}
        </div>
      </form>
    </div>
  );
};