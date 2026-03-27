import React, { useState, useMemo } from 'react';
import { Language, CustomAnglePreset, CustomAngleCategory } from '../types';
import { TrashIcon, EditIcon, PlusIcon, XIcon, MagnifyingGlassIcon } from './Icons';

interface CustomAnglesViewProps {
  language: Language;
  presets: CustomAnglePreset[];
  categories: CustomAngleCategory[];
  onAdd: (preset: Omit<CustomAnglePreset, 'id'>) => void;
  onUpdate: (preset: CustomAnglePreset) => void;
  onDelete: (id: string) => void;
}

const PresetForm: React.FC<{
    language: Language;
    categories: CustomAngleCategory[];
    onSubmit: (data: Omit<CustomAnglePreset, 'id' | 'icon'>) => void;
    initialData?: CustomAnglePreset | null;
    onCancel: () => void;
}> = ({ language, categories, onSubmit, initialData, onCancel }) => {
    const [nameEn, setNameEn] = useState(initialData?.name_en || '');
    const [nameVi, setNameVi] = useState(initialData?.name_vi || '');
    const [prompt, setPrompt] = useState(initialData?.prompt || '');
    const [category, setCategory] = useState(initialData?.category || categories[0]?.id || '');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!nameEn || !nameVi || !prompt || !category) return;
        onSubmit({ name_en: nameEn, name_vi: nameVi, prompt, category });
    };

    return (
        <form onSubmit={handleSubmit} className="p-6 bg-neutral-900 rounded-lg flex flex-col gap-4 w-full max-w-lg mx-auto">
            <header className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-white">
                    {initialData 
                        ? (language === 'vi' ? 'Chỉnh sửa góc chụp' : 'Edit Angle Preset')
                        : (language === 'vi' ? 'Thêm góc chụp mới' : 'Add New Angle Preset')
                    }
                </h3>
                <button type="button" onClick={onCancel} className="p-1 rounded-full text-neutral-400 hover:bg-neutral-800"><XIcon className="h-6 w-6" /></button>
            </header>
            <div>
                <label htmlFor="preset-name-en" className="block text-sm font-medium text-neutral-300 mb-1">Preset Name (EN)</label>
                <input
                    id="preset-name-en"
                    type="text"
                    value={nameEn}
                    onChange={(e) => setNameEn(e.target.value)}
                    placeholder="e.g., Facade Close-up"
                    className="w-full p-2 bg-neutral-800 border border-neutral-700 rounded-md focus:ring-2 focus:ring-amber-500"
                    required
                />
            </div>
             <div>
                <label htmlFor="preset-name-vi" className="block text-sm font-medium text-neutral-300 mb-1">Tên góc chụp (VI)</label>
                <input
                    id="preset-name-vi"
                    type="text"
                    value={nameVi}
                    onChange={(e) => setNameVi(e.target.value)}
                    placeholder="VD: Cận cảnh mặt tiền"
                    className="w-full p-2 bg-neutral-800 border border-neutral-700 rounded-md focus:ring-2 focus:ring-amber-500"
                    required
                />
            </div>
             <div>
                <label htmlFor="preset-category" className="block text-sm font-medium text-neutral-300 mb-1">{language === 'vi' ? 'Danh mục' : 'Category'}</label>
                <select
                    id="preset-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                     className="w-full p-2 bg-neutral-800 border border-neutral-700 rounded-md focus:ring-2 focus:ring-amber-500"
                    required
                >
                    {(categories || []).map(cat => (
                        <option key={cat.id} value={cat.id}>{cat[`name_${language}`]}</option>
                    ))}
                </select>
            </div>
            <div>
                <label htmlFor="preset-prompt" className="block text-sm font-medium text-neutral-300 mb-1">{language === 'vi' ? 'Mô tả (Prompt)' : 'Prompt'}</label>
                <textarea
                    id="preset-prompt"
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    rows={4}
                    placeholder={language === 'vi' ? 'Mô tả chi tiết góc chụp...' : 'Describe the angle in detail...'}
                    className="w-full p-2 bg-neutral-800 border border-neutral-700 rounded-md resize-y focus:ring-2 focus:ring-amber-500"
                    required
                />
            </div>
            <div className="flex justify-end gap-3 pt-2">
                 <button type="button" onClick={onCancel} className="px-4 py-2 bg-neutral-700 rounded-md hover:bg-neutral-600">{language === 'vi' ? 'Hủy' : 'Cancel'}</button>
                <button type="submit" className="px-4 py-2 bg-amber-500 text-black rounded-md hover:bg-amber-600 font-semibold">{initialData ? (language === 'vi' ? 'Lưu thay đổi' : 'Save Changes') : (language === 'vi' ? 'Thêm góc chụp' : 'Add Preset')}</button>
            </div>
        </form>
    )
}

export const CustomAnglesView: React.FC<CustomAnglesViewProps> = ({ language, presets, categories, onAdd, onUpdate, onDelete }) => {
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPreset, setEditingPreset] = useState<CustomAnglePreset | null>(null);
    const [searchTerm, setSearchTerm] = useState('');

    const handleOpenAddModal = () => {
        setEditingPreset(null);
        setIsModalOpen(true);
    };

    const handleOpenEditModal = (preset: CustomAnglePreset) => {
        setEditingPreset(preset);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        // A small delay to allow the modal to fade out before clearing the form state
        setTimeout(() => setEditingPreset(null), 300);
    };

    const handleSubmit = (data: Omit<CustomAnglePreset, 'id' | 'icon'>) => {
        if (editingPreset) {
            onUpdate({ ...data, id: editingPreset.id });
        } else {
            onAdd(data);
        }
        handleCloseModal();
    };
    
    const handleDelete = (id: string) => {
      const confirmMessage = language === 'vi' ? 'Bạn có chắc chắn muốn xóa góc chụp này không?' : 'Are you sure you want to delete this angle preset?';
      if(window.confirm(confirmMessage)) {
        onDelete(id);
      }
    }

    const filteredAndGroupedPresets = useMemo(() => {
        const lowercasedTerm = searchTerm.toLowerCase();

        const matchingPresets = (presets || []).filter(preset => {
            return !searchTerm || 
                   preset.name_en.toLowerCase().includes(lowercasedTerm) || 
                   preset.name_vi.toLowerCase().includes(lowercasedTerm) ||
                   preset.prompt.toLowerCase().includes(lowercasedTerm);
        });

        return categories
            .map(category => ({
                ...category,
                presets: matchingPresets.filter(p => p.category === category.id)
            }))
            .filter(category => category.presets.length > 0);

    }, [presets, categories, searchTerm, language]);

    return (
        <div className="flex-1 flex flex-col p-6 bg-neutral-950/50 overflow-hidden">
             <header className="flex-shrink-0 mb-6 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-white">{language === 'vi' ? 'Thư viện Góc chụp' : 'Angle Library'}</h1>
                    <p className="text-neutral-400 mt-1">{language === 'vi' ? 'Tạo và quản lý các góc chụp tùy chỉnh của bạn.' : 'Create and manage your custom camera angles.'}</p>
                </div>
                 <div className="flex items-center gap-4">
                    <div className="relative flex-grow">
                        <MagnifyingGlassIcon className="h-5 w-5 text-neutral-500 absolute top-1/2 left-3 -translate-y-1/2" />
                        <input 
                            type="search" 
                            value={searchTerm} 
                            onChange={e => setSearchTerm(e.target.value)}
                            placeholder={language === 'vi' ? 'Tìm theo tên hoặc mô tả...' : 'Search by name or prompt...'}
                            className="w-full md:w-64 p-2 pl-10 bg-neutral-800 border border-neutral-700 rounded-md focus:ring-2 focus:ring-amber-500"
                        />
                    </div>
                    <button 
                        onClick={handleOpenAddModal} 
                        className="flex items-center gap-2 px-4 py-2 bg-amber-500 text-black rounded-md hover:bg-amber-600 font-semibold transition-colors"
                    >
                        <PlusIcon className="h-5 w-5"/>
                        <span className="hidden sm:inline">{language === 'vi' ? 'Thêm góc chụp mới' : 'Add New Angle'}</span>
                    </button>
                </div>
            </header>
            
            <div className="flex-1 overflow-y-auto pr-2 -mr-2">
                {filteredAndGroupedPresets.length > 0 ? (
                     <div className="space-y-8">
                        {filteredAndGroupedPresets.map(category => (
                            <section key={category.id}>
                                <h2 className="text-2xl font-semibold text-amber-400 mb-4 sticky top-0 bg-neutral-950/80 backdrop-blur-sm py-2 z-10">{category[`name_${language}`]}</h2>
                                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                                    {category.presets.map(preset => (
                                        <div key={preset.id} className="p-4 rounded-md bg-neutral-900 border border-neutral-800 flex flex-col justify-between h-full">
                                            <div>
                                                <div className="flex justify-between items-start">
                                                    <h4 className="font-semibold text-white pr-4">{language === 'vi' ? preset.name_vi : preset.name_en}</h4>
                                                    <div className="flex gap-1 flex-shrink-0">
                                                        <button onClick={() => handleOpenEditModal(preset)} className="p-1.5 rounded-full text-neutral-400 hover:bg-amber-500/20 hover:text-amber-400 transition-colors" title={language === 'vi' ? 'Sửa' : 'Edit'}>
                                                            <EditIcon className="h-4 w-4"/>
                                                        </button>
                                                        <button onClick={() => handleDelete(preset.id)} className="p-1.5 rounded-full text-neutral-400 hover:bg-red-500/20 hover:text-red-400 transition-colors" title={language === 'vi' ? 'Xoá' : 'Delete'}>
                                                            <TrashIcon className="h-4 w-4"/>
                                                        </button>
                                                    </div>
                                                </div>
                                                <p className="text-sm text-neutral-400 mt-2 line-clamp-3">{preset.prompt}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        ))}
                    </div>
                ) : (
                    <div className="text-center text-neutral-500 py-16">
                        <p>{language === 'vi' ? 'Không tìm thấy góc chụp nào.' : 'No angle presets found.'}</p>
                        <p>{searchTerm ? (language === 'vi' ? 'Hãy thử một từ khóa tìm kiếm khác.' : 'Try a different search term.') : (language === 'vi' ? 'Thêm góc chụp đầu tiên của bạn!' : 'Add your first preset!')}</p>
                    </div>
                )}
            </div>
            
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in" onClick={handleCloseModal}>
                    <div onClick={e => e.stopPropagation()} className="animate-slide-in-up">
                        <PresetForm 
                            language={language} 
                            categories={categories} 
                            onSubmit={handleSubmit}
                            initialData={editingPreset}
                            onCancel={handleCloseModal}
                        />
                    </div>
                </div>
            )}
        </div>
    );
};