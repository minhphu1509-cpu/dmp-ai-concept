import React, { useState, useMemo } from 'react';
import { Language, GalleryItem, Feature } from '../types';
import { StarIcon, TrashIcon, FeatureIcon, GalleryIcon, PlayIcon, XIcon, ContinueWithIcon } from './Icons';

interface GalleryViewProps {
  language: Language;
  items: GalleryItem[];
  features: Feature[];
  onToggleFavorite: (id: string) => void;
  onDelete: (id: string) => void;
  onItemSelect: (item: GalleryItem) => void;
  isMobile: boolean;
}

type SortOption = 'date-desc' | 'date-asc' | 'favorites';

const Lightbox: React.FC<{
  item: GalleryItem;
  onClose: () => void;
  onItemSelect: (item: GalleryItem) => void;
  language: Language;
}> = ({ item, onClose, onItemSelect, language }) => {
  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex flex-col items-center justify-center p-4 animate-fade-in"
      onClick={onClose}
    >
      <div className="relative flex-shrink" onClick={e => e.stopPropagation()}>
        <img src={item.src} alt={item.prompt} className="max-w-[90vw] max-h-[80vh] object-contain rounded-lg shadow-2xl" />
      </div>
      <div className="flex-shrink-0 mt-4 flex items-center gap-4">
        <button 
          onClick={() => {
            onClose();
            onItemSelect(item);
          }}
          className="flex items-center gap-2 px-4 py-2 bg-neutral-800 rounded-md hover:bg-neutral-700 font-semibold transition-colors text-white"
        >
          <ContinueWithIcon className="h-5 w-5" />
          {language === 'vi' ? 'Xem chi tiết' : 'View Details'}
        </button>
      </div>
      <button onClick={onClose} className="absolute top-4 right-4 text-white/70 hover:text-white transition-colors">
        <XIcon className="h-8 w-8" />
      </button>
    </div>
  );
};

export const GalleryView: React.FC<GalleryViewProps> = ({ language, items, features, onToggleFavorite, onDelete, onItemSelect, isMobile }) => {
  const [sort, setSort] = useState<SortOption>('date-desc');
  const [filterFeature, setFilterFeature] = useState<string>('all');
  const [zoomedItem, setZoomedItem] = useState<GalleryItem | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  const featureMap = useMemo(() => 
    features.reduce((acc, f) => {
      acc[f.id] = f;
      return acc;
    }, {} as Record<string, Feature>), 
  [features]);
  
  const availableFeatures = useMemo(() =>
    features.filter(f => items.some(item => item.featureId === f.id)),
  [items, features]);

  const filteredAndSortedItems = useMemo(() => {
    let processedItems = [...items];

    if (filterFeature !== 'all') {
      processedItems = processedItems.filter(item => item.featureId === filterFeature);
    }

    processedItems.sort((a, b) => {
      if (sort === 'favorites') {
        return (b.favorite ? 1 : 0) - (a.favorite ? 1 : 0) || b.timestamp - a.timestamp;
      }
      return sort === 'date-desc' ? b.timestamp - a.timestamp : a.timestamp - b.timestamp;
    });

    return processedItems;
  }, [items, sort, filterFeature]);

  const handlePerformDelete = () => {
    if (deleteConfirmId) {
      onDelete(deleteConfirmId);
      setDeleteConfirmId(null);
    }
  };
  
  const ControlButton: React.FC<{onClick: () => void; isActive: boolean; children: React.ReactNode}> = ({ onClick, isActive, children }) => (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 text-sm font-medium rounded-md transition-colors ${
        isActive ? 'bg-amber-500 text-black' : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-300'
      }`}
    >
      {children}
    </button>
  );

  return (
    <div className="flex-1 flex flex-col p-6 bg-neutral-950/50 overflow-hidden">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-white">{language === 'vi' ? 'Thư viện' : 'Gallery'}</h1>
        <p className="text-neutral-400 mt-1">{language === 'vi' ? `Tổng cộng ${items.length} sản phẩm` : `Total of ${items.length} items`}</p>
      </div>

      <div className="flex flex-wrap items-center gap-4 mb-6 pb-4 border-b border-neutral-700">
        <div className="flex items-center gap-2">
            <span className="text-sm font-semibold text-neutral-400 mr-2">{language === 'vi' ? 'Sắp xếp:' : 'Sort by:'}</span>
            <ControlButton onClick={() => setSort('date-desc')} isActive={sort === 'date-desc'}>{language === 'vi' ? 'Mới nhất' : 'Newest'}</ControlButton>
            <ControlButton onClick={() => setSort('date-asc')} isActive={sort === 'date-asc'}>{language === 'vi' ? 'Cũ nhất' : 'Oldest'}</ControlButton>
            <ControlButton onClick={() => setSort('favorites')} isActive={sort === 'favorites'}>{language === 'vi' ? 'Yêu thích' : 'Favorites'}</ControlButton>
        </div>
         <div className="flex items-center gap-2 flex-wrap">
            <span className="text-sm font-semibold text-neutral-400 mr-2">{language === 'vi' ? 'Dự án:' : 'Project:'}</span>
            <ControlButton onClick={() => setFilterFeature('all')} isActive={filterFeature === 'all'}>{language === 'vi' ? 'Tất cả' : 'All'}</ControlButton>
            {availableFeatures.map(feature => (
                 <ControlButton key={feature.id} onClick={() => setFilterFeature(feature.id)} isActive={filterFeature === 'all'}>
                    {feature[`name_${language}`]}
                 </ControlButton>
            ))}
        </div>
      </div>

      {filteredAndSortedItems.length > 0 ? (
        <div className="flex-1 overflow-y-auto pr-2 -mr-2">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 2xl:grid-cols-6 gap-4">
            {filteredAndSortedItems.map(item => (
              <div 
                key={item.id} 
                className="group relative aspect-square bg-black/30 rounded-lg overflow-hidden shadow-lg cursor-pointer"
                onClick={() => {
                  if (item.type === 'image') {
                    setZoomedItem(item);
                  } else {
                    onItemSelect(item);
                  }
                }}
              >
                <img src={item.type === 'video' ? undefined : item.src} alt={item.prompt} className="w-full h-full object-contain" loading="lazy"/>
                {item.type === 'video' && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                        <div className="p-3 bg-black/50 rounded-full">
                            <PlayIcon className="h-8 w-8 text-white" />
                        </div>
                    </div>
                )}
                <div className={`absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent transition-opacity duration-300 flex flex-col justify-end p-3 ${isMobile ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                    <div className="text-white">
                        <div className="flex items-center text-xs text-neutral-300 mb-1">
                            <FeatureIcon id={item.featureId} className="h-4 w-4 mr-1.5" />
                            <span>{featureMap[item.featureId]?.[`name_${language}`] ?? 'Unknown'}</span>
                        </div>
                        <p className="text-xs text-neutral-400 truncate">{new Date(item.timestamp).toLocaleString()}</p>
                    </div>
                </div>
                <div className={`absolute top-2 right-2 flex flex-col space-y-2 transition-opacity duration-300 ${isMobile ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
                    <button
                        onClick={(e) => { e.stopPropagation(); onToggleFavorite(item.id); }}
                        className={`p-2 rounded-full ${item.favorite ? 'text-yellow-400 bg-yellow-400/20' : 'text-white bg-black/50 hover:bg-neutral-700'}`}
                        title={language === 'vi' ? 'Yêu thích' : 'Favorite'}
                    >
                        <StarIcon className="h-5 w-5" filled={item.favorite} />
                    </button>
                    <button
                        onClick={(e) => { e.stopPropagation(); setDeleteConfirmId(item.id); }}
                        className="p-2 rounded-full text-white bg-black/50 hover:bg-red-500"
                        title={language === 'vi' ? 'Xóa' : 'Delete'}
                    >
                        <TrashIcon className="h-5 w-5" />
                    </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center text-center">
          <div className="text-neutral-500">
            <GalleryIcon className="h-16 w-16 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-neutral-300">{language === 'vi' ? 'Thư viện trống' : 'Gallery is Empty'}</h3>
            <p>{language === 'vi' ? 'Các sản phẩm bạn tạo sẽ xuất hiện ở đây.' : 'Items you generate will appear here.'}</p>
          </div>
        </div>
      )}

      {zoomedItem && (
        <Lightbox 
          item={zoomedItem} 
          onClose={() => setZoomedItem(null)} 
          onItemSelect={onItemSelect}
          language={language}
        />
      )}
      {deleteConfirmId && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4 animate-fade-in" onClick={() => setDeleteConfirmId(null)}>
            <div className="bg-neutral-800 p-6 rounded-lg text-center shadow-lg" onClick={e => e.stopPropagation()}>
                <h3 className="text-lg font-bold text-white mb-2">{language === 'vi' ? 'Xác nhận Xóa' : 'Confirm Deletion'}</h3>
                <p className="text-sm text-neutral-400 mb-6">{language === 'vi' ? 'Bạn có chắc chắn muốn xóa mục này không? Hành động này không thể hoàn tác.' : 'Are you sure you want to delete this item? This action cannot be undone.'}</p>
                <div className="flex justify-center gap-4">
                    <button onClick={() => setDeleteConfirmId(null)} className="px-6 py-2 bg-neutral-600 rounded-md hover:bg-neutral-500 font-semibold">{language === 'vi' ? 'Hủy' : 'Cancel'}</button>
                    <button onClick={handlePerformDelete} className="px-6 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 font-semibold">{language === 'vi' ? 'Xóa' : 'Delete'}</button>
                </div>
            </div>
        </div>
    )}
    </div>
  );
};