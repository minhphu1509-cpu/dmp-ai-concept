
import React, { useState, useMemo, useEffect, useRef } from 'react';
import { Language, Feature, AppView } from '../types';
import { XIcon, MagnifyingGlassIcon, FeatureIcon, ClockIcon } from './Icons';
import { featureCategories } from '../constants';

interface QuickSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  features: Feature[];
  language: Language;
  onSelectView: (view: AppView) => void;
  recentFeatures: string[];
}

const HighlightedText: React.FC<{ text: string; highlight: string }> = ({ text, highlight }) => {
  if (!highlight.trim()) {
    return <>{text}</>;
  }
  const regex = new RegExp(`(${highlight.replace(/[-\/\\^$*+?.()|[\]{}]/g, '\\$&')})`, 'gi');
  const parts = text.split(regex);
  return (
    <>
      {parts.map((part, i) =>
        regex.test(part) ? (
          <strong key={i} className="text-amber-400 font-bold bg-amber-500/10">
            {part}
          </strong>
        ) : (
          part
        )
      )}
    </>
  );
};


export const QuickSearchModal: React.FC<QuickSearchModalProps> = ({
  isOpen,
  onClose,
  features,
  language,
  onSelectView,
  recentFeatures,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const activeItemRef = useRef<HTMLButtonElement>(null);
  const resultsContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setSearchTerm('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen]);

  const handleSelect = (featureId: string) => {
    onSelectView({ type: 'feature', id: featureId });
    onClose();
  };
  
  const SearchResultItem: React.FC<{feature: Feature, index: number}> = ({ feature, index }) => (
    <button
        ref={selectedIndex === index ? activeItemRef : null}
        key={feature.id}
        onClick={() => handleSelect(feature.id)}
        className={`w-full flex items-center gap-4 p-3 text-left rounded-md transition-colors ${
            selectedIndex === index ? 'bg-amber-500/20' : 'hover:bg-amber-500/10'
        }`}
    >
        <FeatureIcon id={feature.id} className="h-6 w-6 text-neutral-400 flex-shrink-0" />
        <div>
            <p className="font-semibold text-neutral-200">
                <HighlightedText text={feature[`name_${language}`]} highlight={searchTerm} />
            </p>
            <p className="text-sm text-neutral-400">
                <HighlightedText text={feature[`description_${language}`]} highlight={searchTerm} />
            </p>
        </div>
    </button>
  );

  const groupedAndFilteredFeatures = useMemo(() => {
    const categories = featureCategories[language];
    if (!searchTerm) return [];

    const lowercasedTerm = searchTerm.toLowerCase();

    return Object.entries(categories)
      .map(([categoryName, featureIds]) => {
        const matchingFeatures = (Array.isArray(featureIds) ? featureIds : [])
          .map(id => features.find(f => f.id === id))
          .filter((f): f is Feature =>
            !!f &&
            (f.name_en.toLowerCase().includes(lowercasedTerm) ||
             f.name_vi.toLowerCase().includes(lowercasedTerm) ||
             f.description_en.toLowerCase().includes(lowercasedTerm) ||
             f.description_vi.toLowerCase().includes(lowercasedTerm))
          );
        return { categoryName, features: matchingFeatures };
      })
      .filter(group => group.features.length > 0);
  }, [searchTerm, features, language]);
  
  const recentFeatureObjects = useMemo(() => 
    recentFeatures
      .map(id => features.find(f => f.id === id))
      .filter((f): f is Feature => !!f),
  [recentFeatures, features]);

  const fullGroupedFeatures = useMemo(() => {
    const categories = featureCategories[language];
    return Object.entries(categories)
      .map(([categoryName, featureIds]) => {
        const categoryFeatures = (Array.isArray(featureIds) ? featureIds : [])
          .map(id => features.find(f => f.id === id))
          .filter((f): f is Feature => !!f);
        return { categoryName, features: categoryFeatures };
      })
      .filter(group => group.features.length > 0);
  }, [features, language]);

  const flatSearchResults = useMemo(() => groupedAndFilteredFeatures.flatMap(g => g.features), [groupedAndFilteredFeatures]);

  const allItems = useMemo(() => {
    if (searchTerm) {
        return flatSearchResults;
    }
    const recentIds = new Set(recentFeatureObjects.map(f => f.id));
    const allOtherFeatures = fullGroupedFeatures.flatMap(g => g.features).filter(f => !recentIds.has(f.id));
    return [...recentFeatureObjects, ...allOtherFeatures];
  }, [searchTerm, flatSearchResults, recentFeatureObjects, fullGroupedFeatures]);
  
  useEffect(() => {
    setSelectedIndex(0);
  }, [searchTerm]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
        if (!isOpen) return;

        if (e.key === 'ArrowDown') {
            e.preventDefault();
            setSelectedIndex(prev => (prev + 1) % (allItems.length || 1));
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setSelectedIndex(prev => (prev - 1 + (allItems.length || 1)) % (allItems.length || 1));
        } else if (e.key === 'Enter') {
            e.preventDefault();
            const selectedFeature = allItems[selectedIndex];
            if (selectedFeature) {
                handleSelect(selectedFeature.id);
            }
        } else if (e.key === 'Escape') {
            onClose();
        }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, allItems, selectedIndex, onClose]);

  useEffect(() => {
    activeItemRef.current?.scrollIntoView({
        block: 'nearest',
    });
  }, [selectedIndex]);

  if (!isOpen) return null;
  
  return (
    <div
      className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex justify-center p-4 pt-[10vh] animate-fade-in"
      onClick={onClose}
    >
      <div
        className="bg-neutral-900 rounded-lg shadow-2xl w-full max-w-2xl h-fit max-h-[80vh] flex flex-col overflow-hidden border border-neutral-700"
        onClick={e => e.stopPropagation()}
      >
        <div className="p-4 flex-shrink-0">
          <div className="relative">
            <MagnifyingGlassIcon className="h-6 w-6 text-neutral-500 absolute top-1/2 left-4 -translate-y-1/2" />
            <input
              ref={inputRef}
              type="text"
              placeholder={language === 'vi' ? 'Tìm kiếm công cụ, tính năng...' : 'Search for tools, features...'}
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full p-4 pl-14 bg-transparent border border-neutral-700 rounded-md focus:ring-2 focus:ring-amber-500 focus:outline-none text-lg text-white placeholder:text-neutral-500"
            />
          </div>
        </div>
        <div ref={resultsContainerRef} className="flex-1 overflow-y-auto">
          {searchTerm ? (
            groupedAndFilteredFeatures.length > 0 ? (
                <div className="space-y-4 p-4 pt-0">
                {groupedAndFilteredFeatures.map(group => (
                    <div key={group.categoryName}>
                    <h4 className="font-semibold text-neutral-500 mb-2 px-2 text-xs uppercase tracking-wider">{group.categoryName}</h4>
                    <div className="space-y-1">
                        {group.features.map(feature => {
                            const overallIndex = allItems.findIndex(item => item.id === feature.id);
                            return <SearchResultItem key={feature.id} feature={feature} index={overallIndex} />
                        })}
                    </div>
                    </div>
                ))}
                </div>
            ) : (
                <div className="flex items-center justify-center h-full text-neutral-500 p-8">
                    <p>{language === 'vi' ? 'Không tìm thấy kết quả nào.' : 'No results found.'}</p>
                </div>
            )
          ) : (
            <div className="space-y-4 p-4 pt-0">
                {/* Recent Features Section */}
                {recentFeatureObjects.length > 0 && (
                    <div>
                        <h4 className="font-semibold text-neutral-500 mb-2 px-2 text-xs uppercase tracking-wider">{language === 'vi' ? 'Sử dụng gần đây' : 'Recently Used'}</h4>
                        <div className="space-y-1">
                            {recentFeatureObjects.map(feature => {
                                const overallIndex = allItems.findIndex(item => item.id === feature.id);
                                return <SearchResultItem key={feature.id} feature={feature} index={overallIndex} />;
                            })}
                        </div>
                    </div>
                )}
                
                {/* All Features Section */}
                {fullGroupedFeatures.map(group => {
                    const featuresInGroup = recentFeatureObjects.length > 0 
                        ? group.features.filter(f => !recentFeatureObjects.some(rf => rf.id === f.id))
                        : group.features;
                    
                    if (featuresInGroup.length === 0) return null;

                    return (
                        <div key={group.categoryName}>
                            <h4 className="font-semibold text-neutral-500 mb-2 px-2 text-xs uppercase tracking-wider">{group.categoryName}</h4>
                            <div className="space-y-1">
                            {featuresInGroup.map(feature => {
                                const overallIndex = allItems.findIndex(item => item.id === feature.id);
                                return <SearchResultItem key={feature.id} feature={feature} index={overallIndex} />;
                            })}
                            </div>
                        </div>
                    );
                })}
            </div>
          )}
        </div>
        <footer className="p-2 border-t border-neutral-800 text-xs text-neutral-500 text-center flex-shrink-0">
          {language === 'vi' ? 'Mẹo: Dùng phím ↑ ↓ để điều hướng, ↵ để chọn, và Esc để đóng.' : 'Tip: Use ↑ ↓ to navigate, ↵ to select, and Esc to close.'}
        </footer>
      </div>
    </div>
  );
};
