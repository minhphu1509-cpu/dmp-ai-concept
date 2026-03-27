

import React from 'react';
import { Language } from '../types';
import { XIcon } from './Icons';

interface AboutModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
}

const aboutContent = {
  en: {
    title: "About AI Concept Studio",
    appName: "DMP. AI Concept Studio — Architectural Visualization & Photo Edit .V3.0.0",
    description: `Welcome to Version 3.0, powered by the revolutionary **AI Copilot**. This is more than an app; it's your intelligent partner in design, now featuring cutting-edge contextual awareness.
- **Context-Aware Commands:** The AI Copilot now "sees" your workspace. Give natural commands like "make the sky dramatic" or "change to a brutalist style," and it will understand the context and execute the changes for you.
- **Intelligent Tool Automation:** Your Copilot can switch features, fill in prompts, and even initiate generations based on your conversation. It streamlines your entire workflow, from a simple sketch to a final cinematic video.
- **Full Creative Suite:** All the powerful tools from previous versions are enhanced, including Architecture Pro (2D-to-3D), Site Intelligence (analysis, cost estimation), advanced photo editing, AI video generation, and more.
- **Peak 3.0 Technology:** Experience the future of creative tools with a floating, resizable Copilot window, making the AI a seamless part of your design environment.`,
    developerTitle: "About the Developer",
    developerName: "DMP. AI Dev",
    releaseDate: "Release Date: 5/11/2025",
    contactTitle: "Contact Information",
    contactItems: {
        mail: "minhphu1509@gmail.com",
        hotline: "+84 766771509",
    }
  },
  vi: {
    title: "Về AI Concept Studio",
    appName: "DMP. AI Concept Studio — Diễn hoạ Kiến trúc & Chỉnh sửa Ảnh .V3.0.0",
    description: `Chào mừng đến với Phiên bản 3.0, được trang bị **AI Copilot** mang tính cách mạng. Đây không chỉ là một ứng dụng; đó là đối tác thiết kế thông minh của bạn, nay có khả năng nhận thức bối cảnh tiên tiến.
- **Lệnh theo Ngữ cảnh:** AI Copilot giờ đây có thể "nhìn thấy" không gian làm việc của bạn. Đưa ra các lệnh tự nhiên như "làm cho bầu trời kịch tính hơn" hoặc "chuyển sang phong cách brutalist," và nó sẽ hiểu ngữ cảnh và thực hiện các thay đổi cho bạn.
- **Tự động hóa Công cụ Thông minh:** Copilot của bạn có thể chuyển đổi tính năng, điền vào các mô tả, và thậm chí bắt đầu quá trình tạo ảnh dựa trên cuộc trò chuyện của bạn. Nó tối ưu hóa toàn bộ quy trình làm việc của bạn, từ một bản phác thảo đơn giản đến một video điện ảnh hoàn chỉnh.
- **Bộ Công cụ Sáng tạo Toàn diện:** Tất cả các công cụ mạnh mẽ từ các phiên bản trước đều được nâng cao, bao gồm Kiến trúc Pro (2D sang 3D), Phân tích Địa điểm (phân tích, dự toán chi phí), chỉnh sửa ảnh nâng cao, tạo video AI, v.v.
- **Công nghệ Đỉnh cao 3.0:** Trải nghiệm tương lai của các công cụ sáng tạo với cửa sổ Copilot nổi, có thể thay đổi kích thước, biến AI thành một phần liền mạch trong môi trường thiết kế của bạn.`,
    developerTitle: "Về Nhà phát triển",
    developerName: "DMP. AI Dev",
    releaseDate: "Ngày phát hành: 5/11/2025",
    contactTitle: "Thông tin liên hệ",
    contactItems: {
        mail: "minhphu1509@gmail.com",
        hotline: "+84 766771509",
    }
  }
};

const MarkdownRenderer: React.FC<{ content: string }> = ({ content }) => {
    const lines = content.split('\n');
    return (
        <div className="text-sm leading-relaxed space-y-2">
            {lines.map((line, index) => {
                if (line.startsWith('- ')) {
                    const parts = line.substring(2).split(/(\*\*.*?\*\*)/g);
                    return (
                        <div key={index} className="flex items-start">
                            <span className="mr-2 mt-1 text-amber-400">&#8226;</span>
                            <p>
                                {parts.map((part, i) =>
                                    part.startsWith('**') && part.endsWith('**') ? (
                                        <strong key={i} className="font-bold text-neutral-100">{part.slice(2, -2)}</strong>
                                    ) : (
                                        part
                                    )
                                )}
                            </p>
                        </div>
                    );
                }
                return <p key={index}>{line}</p>;
            })}
        </div>
    );
};


export const AboutModal: React.FC<AboutModalProps> = ({ isOpen, onClose, language }) => {
  if (!isOpen) return null;

  const content = aboutContent[language];

  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-neutral-900 rounded-lg shadow-2xl w-full max-w-2xl h-full max-h-[85vh] flex flex-col overflow-hidden border border-neutral-700"
        onClick={e => e.stopPropagation()}
      >
        <header className="p-4 border-b border-neutral-800 flex items-center justify-between flex-shrink-0">
          <h2 className="text-xl font-bold text-white">{content.title}</h2>
          <button onClick={onClose} className="text-neutral-400 hover:text-white transition-colors">
            <XIcon className="h-6 w-6" />
          </button>
        </header>
        <main className="flex-1 overflow-y-auto p-6 text-neutral-300 space-y-6">
            <div>
                <h3 className="text-lg font-semibold text-amber-400 mb-2">{content.appName}</h3>
                <MarkdownRenderer content={content.description} />
            </div>
             <div>
                <h3 className="text-lg font-semibold text-amber-400 mb-2">{content.developerTitle}</h3>
                <p className="text-sm leading-relaxed">{content.developerName}</p>
                <p className="text-sm text-neutral-400">{content.releaseDate}</p>
            </div>
            <div>
                <h3 className="text-lg font-semibold text-amber-400 mb-2">{content.contactTitle}</h3>
                <ul className="text-sm space-y-1">
                    <li><strong>Mail:</strong> <a href={`mailto:${content.contactItems.mail}`} className="text-amber-400 hover:underline">{content.contactItems.mail}</a></li>
                    <li><strong>Hotline:</strong> <a href={`tel:${content.contactItems.hotline.replace(/\s/g, '')}`} className="text-amber-400 hover:underline">{content.contactItems.hotline}</a></li>
                </ul>
            </div>
        </main>
      </div>
    </div>
  );
};