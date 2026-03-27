
import React, { useState } from 'react';
import { Language, GalleryItem, Feature } from '../types';
import { StarIcon, TrashIcon, DownloadIcon, XIcon, FeatureIcon, ContinueWithIcon, MagnifyingGlassIcon } from './Icons';

interface GalleryDetailViewProps {
  item: GalleryItem;
  feature: Feature | undefined;
  features: Feature[];
  language: Language;
  onClose: () => void;
  onToggleFavorite: (id: string) => void;
  onDelete: (id: string) => void;
  onContinueWith: (imageSrc: string, prompt: string) => void;
  onAnalyzeImage: (imageSrc: string, prompt: string, targetFeatureId: string) => void;
}

export const GalleryDetailView: React.FC<GalleryDetailViewProps> = ({
  item,
  feature,
  features,
  language,
  onClose,
  onToggleFavorite,
  onDelete,
  onContinueWith,
  onAnalyzeImage,
}) => {
  const [isZoomed, setIsZoomed] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  
  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = item.src;
    const extension = item.type === 'video' ? 'mp4' : 'png';
    const fileName = `ai-concep-studio-${item.id}.${extension}`;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };
  
  const handleDelete = () => {
    setIsConfirmingDelete(true);
  }

  const handleConfirmDelete = () => {
    onDelete(item.id);
    setIsConfirmingDelete(false); // Close modal on delete
  }

  const handleWorkflowAction = () => {
    onContinueWith(item.src, item.prompt);
    onClose();
  };
  
  const handleAnalyze = () => {
    onAnalyzeImage(item.src, item.prompt, item.featureId);
    onClose();
  };

  const handleImageClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (item.type === 'image') {
      setIsZoomed(!isZoomed);
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div 
        className="bg-neutral-900 rounded-lg shadow-2xl w-full max-w-6xl h-full max-h-[90vh] flex flex-col md:flex-row overflow-hidden border border-neutral-700 relative"
        onClick={e => e.stopPropagation()}
      >
        {/* Media Panel */}
        <div 
          className={`flex-1 bg-black/30 flex p-4 overflow-auto min-h-0 ${isZoomed ? 'items-start justify-start' : 'items-center justify-center'}`}
          onClick={isZoomed ? () => setIsZoomed(false) : undefined}
        >
            {item.type === 'video' ? (
                <div className="m-auto flex items-center justify-center w-full h-full">
                    <video src={item.src} controls autoPlay loop className="max-w-full max-h-full object-contain" />
                </div>
            ) : (
                <img 
                  src={item.src} 
                  alt={item.prompt} 
                  className={`transition-transform duration-300 ${isZoomed ? 'max-w-none cursor-zoom-out' : 'max-w-full max-h-full object-contain cursor-zoom-in'}`}
                  onClick={handleImageClick}
                />
            )}
        </div>

        {/* Details Panel */}
        <div className="w-full md:w-[350px] flex-shrink-0 bg-neutral-900/50 p-6 flex flex-col border-t md:border-t-0 md:border-l border-neutral-800 overflow-y-auto">
          <div className="flex items-start justify-between mb-6">
            <h2 className="text-xl font-bold text-white">{language === 'vi' ? 'Chi tiết' : 'Details'}</h2>
            <button onClick={onClose} className="text-neutral-400 hover:text-white transition-colors">
              <XIcon className="h-6 w-6" />
            </button>
          </div>

          {/* Actions */}
          <div className="grid grid-cols-3 gap-2 mb-6">
            <button
                onClick={() => onToggleFavorite(item.id)}
                title={item.favorite ? (language === 'vi' ? 'Bỏ yêu thích' : 'Unfavorite') : (language === 'vi' ? 'Yêu thích' : 'Favorite')}
                className={`flex flex-col items-center justify-center space-y-1 py-2 px-3 text-sm font-medium rounded-md transition-colors ${item.favorite ? 'bg-yellow-500/20 text-yellow-400 hover:bg-yellow-500/30' : 'bg-neutral-800 hover:bg-neutral-700'}`}
            >
                <StarIcon className="h-5 w-5" filled={item.favorite} />
                <span>{language === 'vi' ? 'Thích' : 'Favorite'}</span>
            </button>
             <button
                onClick={handleDownload}
                title={language === 'vi' ? 'Tải xuống tệp này' : 'Download this file'}
                className="flex flex-col items-center justify-center space-y-1 py-2 px-3 text-sm font-medium rounded-md bg-neutral-800 hover:bg-amber-500 hover:text-black transition-colors"
            >
                <DownloadIcon className="h-5 w-5" />
                <span>{language === 'vi' ? 'Tải xuống' : 'Download'}</span>
            </button>
             <button
                onClick={handleDelete}
                title={language === 'vi' ? 'Xóa mục này' : 'Delete this item'}
                className="flex flex-col items-center justify-center space-y-1 py-2 px-3 text-sm font-medium rounded-md bg-neutral-800 hover:bg-red-600 transition-colors"
            >
                <TrashIcon className="h-5 w-5" />
                <span>{language === 'vi' ? 'Xóa' : 'Delete'}</span>
            </button>
          </div>
          
          {/* Metadata */}
          <div className="space-y-5 text-sm">
            <div>
              <label className="font-semibold text-neutral-400 block mb-1.5">{language === 'vi' ? 'Mô tả' : 'Prompt'}</label>
              <p className="bg-neutral-800/50 p-3 rounded-md text-neutral-200 whitespace-pre-wrap break-words max-h-40 overflow-y-auto">{item.prompt || (language === 'vi' ? 'Không có mô tả' : 'No prompt provided')}</p>
            </div>
            
             <div>
              <label className="font-semibold text-neutral-400 block mb-1.5">{language === 'vi' ? 'Tính năng' : 'Feature Used'}</label>
              {feature ? (
                <div className="flex items-center bg-neutral-800/50 p-3 rounded-md">
                   <FeatureIcon id={feature.id} className="h-5 w-5 mr-3 text-amber-400 flex-shrink-0" />
                   <span className="text-neutral-200">{feature[`name_${language}`]}</span>
                </div>
              ) : (
                 <p className="bg-neutral-800/50 p-3 rounded-md text-neutral-400">{language === 'vi' ? 'Không rõ' : 'Unknown'}</p>
              )}
            </div>

            <div>
              <label className="font-semibold text-neutral-400 block mb-1.5">{language === 'vi' ? 'Ngày tạo' : 'Date Created'}</label>
              <p className="bg-neutral-800/50 p-3 rounded-md text-neutral-200">{new Date(item.timestamp).toLocaleString(language === 'vi' ? 'vi-VN' : 'en-US')}</p>
            </div>
            
            {/* Workflow Actions */}
            {item.type === 'image' && (
                <div>
                  <label className="font-semibold text-neutral-400 block mb-1.5">{language === 'vi' ? 'Hành động' : 'Workflow Actions'}</label>
                   <div className="bg-neutral-800/50 p-3 rounded-md text-neutral-400 space-y-2">
                     <button
                        onClick={handleAnalyze}
                        className="w-full flex items-center text-left p-2 bg-neutral-700/60 text-white font-medium rounded-md hover:bg-neutral-700 transition-colors"
                     >
                        <MagnifyingGlassIcon className="h-5 w-5 mr-3 text-amber-400 flex-shrink-0" />
                        <span>{language === 'vi' ? 'Phân tích với AI' : 'Analyze with AI'}</span>
                     </button>
                     <button
                        onClick={handleWorkflowAction}
                        className="w-full flex items-center text-left p-2 bg-neutral-700/60 text-white font-medium rounded-md hover:bg-neutral-700 transition-colors"
                     >
                        <ContinueWithIcon className="h-5 w-5 mr-3 text-amber-400 flex-shrink-0" />
                        <span>{language === 'vi' ? 'Tiếp tục với tính năng khác...' : 'Continue with another feature...'}</span>
                     </button>
                   </div>
                </div>
            )}
          </div>
        </div>
        {isConfirmingDelete && (
          <div className="absolute inset-0 bg-black/70 flex items-center justify-center z-20" onClick={(e) => e.stopPropagation()}>
            <div className="bg-neutral-800 p-6 rounded-lg text-center shadow-lg">
              <h3 className="text-lg font-bold text-white mb-2">{language === 'vi' ? 'Xác nhận Xóa' : 'Confirm Deletion'}</h3>
              <p className="text-sm text-neutral-400 mb-6">{language === 'vi' ? 'Hành động này không thể hoàn tác.' : 'This action cannot be undone.'}</p>
              <div className="flex justify-center gap-4">
                <button onClick={() => setIsConfirmingDelete(false)} className="px-6 py-2 bg-neutral-600 rounded-md hover:bg-neutral-500 font-semibold">{language === 'vi' ? 'Hủy' : 'Cancel'}</button>
                <button onClick={handleConfirmDelete} className="px-6 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 font-semibold">{language === 'vi' ? 'Xóa' : 'Delete'}</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
