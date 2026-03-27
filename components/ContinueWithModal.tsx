import React from 'react';
import { Language, Feature } from '../types';
import { XIcon, FeatureIcon } from './Icons';

interface ContinueWithModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  features: Feature[];
  data: { imageSrc: string; prompt: string };
  onSelectFeature: (featureId: string, imageSrc: string, prompt: string) => void;
}

export const ContinueWithModal: React.FC<ContinueWithModalProps> = ({
  isOpen,
  onClose,
  language,
  features,
  data,
  onSelectFeature,
}) => {
  if (!isOpen) return null;

  const compatibleFeatures = features.filter(f => f.upload_type === 'single' || f.upload_type === 'multiple');

  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-neutral-900 rounded-lg shadow-2xl w-full max-w-4xl h-full max-h-[85vh] flex flex-col overflow-hidden border border-neutral-700"
        onClick={e => e.stopPropagation()}
      >
        <header className="p-4 border-b border-neutral-800 flex items-center justify-between flex-shrink-0">
          <h2 className="text-xl font-bold text-white">{language === 'vi' ? 'Tiếp tục Sáng tạo Với...' : 'Continue Creating With...'}</h2>
          <button onClick={onClose} className="text-neutral-400 hover:text-white transition-colors">
            <XIcon className="h-6 w-6" />
          </button>
        </header>
        <main className="flex-1 flex flex-col md:flex-row overflow-hidden">
          <div className="w-full md:w-1/3 bg-black/20 p-4 border-b md:border-b-0 md:border-r border-neutral-800 flex flex-col gap-4">
            <h3 className="text-sm font-semibold text-neutral-400">{language === 'vi' ? 'Ảnh Nguồn' : 'Source Image'}</h3>
            <img src={data.imageSrc} alt="Source for next step" className="w-full rounded-md aspect-square object-contain bg-black/30" />
            <h3 className="text-sm font-semibold text-neutral-400 mt-2">{language === 'vi' ? 'Mô tả Nguồn' : 'Source Prompt'}</h3>
            <p className="text-xs text-neutral-300 bg-neutral-800/50 p-2 rounded-md max-h-32 overflow-y-auto">{data.prompt}</p>
          </div>
          <div className="flex-1 p-4 overflow-y-auto">
            <h3 className="text-sm font-semibold text-neutral-400 mb-3">{language === 'vi' ? 'Chọn một tính năng tương thích' : 'Select a compatible feature'}</h3>
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
              {compatibleFeatures.map(feature => (
                <button
                  key={feature.id}
                  onClick={() => onSelectFeature(feature.id, data.imageSrc, data.prompt)}
                  className="flex flex-col items-center gap-2 p-4 text-center bg-neutral-800 rounded-lg hover:bg-amber-500/20 hover:border-amber-500/50 border border-transparent transition-all duration-200 h-full"
                >
                  <FeatureIcon id={feature.id} className="h-8 w-8 text-amber-400" />
                  <span className="text-sm font-semibold text-neutral-200">{feature[`name_${language}`]}</span>
                  <p className="text-xs text-neutral-400 line-clamp-2">{feature[`description_${language}`]}</p>
                </button>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
