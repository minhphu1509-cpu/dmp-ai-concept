
import React, { useRef, useEffect, useState, useCallback } from 'react';
import { Language, MapCoordinates, MapSelectionMode, PointOfInterest } from '../types';
import { MapPinIcon, SatelliteIcon, StreetViewIcon } from './Icons';


declare const L: any; // Let TypeScript know L is a global from the script tag
declare const html2canvas: any; // Let TypeScript know html2canvas is a global from the script tag

interface MapDisplayProps {
  language: Language;
  mapLocation: MapCoordinates | null;
  onMapLocationChange?: (coords: MapCoordinates) => void;
  selectionMode: MapSelectionMode;
  onSelectionEnd: (imageDataUrl: string) => void;
  onSelectionCancel: () => void;
  pointsOfInterest: PointOfInterest[];
}

interface SelectionRect {
    x: number;
    y: number;
    width: number;
    height: number;
}
type InteractionMode = 'idle' | 'drawing' | 'moving' | 'resizing';
type ResizeHandle = 'tl' | 't' | 'tr' | 'l' | 'r' | 'bl' | 'b' | 'br';

const HANDLES: ResizeHandle[] = ['tl', 't', 'tr', 'l', 'r', 'bl', 'b', 'br'];

const ModeButton: React.FC<{ title: string; isActive: boolean; onClick: () => void; disabled?: boolean; children: React.ReactNode; }> = ({ title, isActive, onClick, disabled, children }) => (
    <button
        title={title}
        disabled={disabled}
        onClick={onClick}
        className={`flex items-center gap-2 px-3 py-1.5 text-sm rounded-md transition-colors ${
            isActive ? 'bg-amber-500 text-black font-semibold' : 'bg-neutral-800 hover:bg-neutral-700 text-neutral-300'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
        {children}
    </button>
);


export const MapDisplay: React.FC<MapDisplayProps> = ({ language, mapLocation, onMapLocationChange, selectionMode, onSelectionEnd, onSelectionCancel, pointsOfInterest }) => {
    const mapContainerRef = useRef<HTMLDivElement>(null);
    const mapInstance = useRef<any | null>(null);
    const markerInstance = useRef<any | null>(null);
    const poiMarkers = useRef<any[]>([]);

    const [mapMode, setMapMode] = useState<'2d' | '3d' | 'street'>('2d');
    const [isIframeLoading, setIsIframeLoading] = useState(false);
    
    // State for the interactive selection rectangle
    const [selectionRect, setSelectionRect] = useState<SelectionRect | null>(null);
    const [interactionMode, setInteractionMode] = useState<InteractionMode>('idle');
    const [activeHandle, setActiveHandle] = useState<ResizeHandle | null>(null);
    const [isCapturing, setIsCapturing] = useState(false);
    const dragStartPos = useRef({ x: 0, y: 0 });
    const initialRectOnDrag = useRef<SelectionRect | null>(null);

    const lat = mapLocation?.lat ?? 21.028511; // Default to Hanoi if no location
    const lng = mapLocation?.lng ?? 105.804817;
    const satelliteUrl = `https://www.google.com/maps?q=${lat},${lng}&hl=${language}&t=k&z=18&ie=UTF8&iwloc=&output=embed`;
    const streetViewUrl = `https://www.google.com/maps?layer=c&cbll=${lat},${lng}&cbp=12,0,0,0,0&output=svembed`;

    useEffect(() => {
        if (selectionMode === 'inactive') {
            setSelectionRect(null);
            setInteractionMode('idle');
        }
    }, [selectionMode]);

    useEffect(() => {
        if (mapMode !== '2d' || !mapContainerRef.current || typeof L === 'undefined') return;
        
        delete (L.Icon.Default.prototype as any)._getIconUrl;
        L.Icon.Default.mergeOptions({
            iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
            iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
            shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
        });

        if (!mapInstance.current) {
            const initialCoords: [number, number] = mapLocation ? [mapLocation.lat, mapLocation.lng] : [21.028511, 105.804817];
            const initialZoom = mapLocation ? 14 : 2;

            mapInstance.current = L.map(mapContainerRef.current, {
                zoomControl: true,
                attributionControl: false,
            }).setView(initialCoords, initialZoom);

            L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png').addTo(mapInstance.current);
            L.control.attribution({prefix: '<a href="https://leafletjs.com" title="A JS library for interactive maps">Leaflet</a> | &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors', position: 'bottomright'}).addTo(mapInstance.current);

            markerInstance.current = L.marker(initialCoords).addTo(mapInstance.current);

            mapInstance.current.on('click', (e: any) => {
                const { lat, lng } = e.latlng;
                if (onMapLocationChange && selectionMode === 'inactive') {
                    onMapLocationChange({ lat, lng });
                }
            });
        }
        
        if (mapLocation && mapInstance.current) {
            const newLatLng: [number, number] = [mapLocation.lat, mapLocation.lng];
            const currentCenter = mapInstance.current.getCenter();
            if (currentCenter.lat.toFixed(6) !== newLatLng[0].toFixed(6) || currentCenter.lng.toFixed(6) !== newLatLng[1].toFixed(6)) {
                 mapInstance.current.flyTo(newLatLng, 14);
            }
           
            if (markerInstance.current) {
                markerInstance.current.setLatLng(newLatLng);
            }
        }

    }, [mapMode, mapLocation, onMapLocationChange, selectionMode]);

    useEffect(() => {
        if (mapMode !== '2d' || !mapInstance.current || !pointsOfInterest) return;

        poiMarkers.current.forEach(marker => mapInstance.current.removeLayer(marker));
        poiMarkers.current = [];

        const iconHtml = `<svg xmlns="http://www.w3.org/2000/svg" fill="currentColor" viewBox="0 0 24 24" stroke-width="1.5" stroke="black" class="h-8 w-8 text-fuchsia-500/80 drop-shadow-lg"><path stroke-linecap="round" stroke-linejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z" /><path stroke-linecap="round" stroke-linejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" /></svg>`;
        const customIcon = L.divIcon({ html: iconHtml, className: 'custom-leaflet-icon', iconSize: [32, 32], iconAnchor: [16, 32], popupAnchor: [0, -32] });

        pointsOfInterest.forEach(poi => {
            const marker = L.marker([poi.lat, poi.lng], { icon: customIcon })
                .addTo(mapInstance.current)
                .bindPopup(`<div class="text-sm"><b class="text-base">${poi.name}</b><br><i class="text-neutral-500">${poi.type}</i><br><p class="mt-1">${poi.description}</p></div>`);
            poiMarkers.current.push(marker);
        });

    }, [mapMode, pointsOfInterest]);

    useEffect(() => {
        if (selectionMode === 'selecting' && mapMode !== '2d') {
            setMapMode('2d');
        }
    }, [selectionMode, mapMode]);
    
    useEffect(() => {
        if (mapMode === '3d' || mapMode === 'street') {
            setIsIframeLoading(true);
        }
    }, [mapMode]);

    // Selection Interaction Logic (adapted from MaskEditor)
    const getMousePos = (e: MouseEvent | React.MouseEvent) => {
        const rect = mapContainerRef.current?.getBoundingClientRect();
        if (!rect) return { x: 0, y: 0 };
        return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    const handleInteractionStart = (e: React.MouseEvent, handle?: ResizeHandle) => {
        if (selectionMode !== 'selecting') return;
        e.stopPropagation();
        const pos = getMousePos(e);
        dragStartPos.current = pos;
        initialRectOnDrag.current = selectionRect;

        if (handle) {
          setInteractionMode('resizing');
          setActiveHandle(handle);
        } else {
          setInteractionMode('moving');
        }
    };

    const handleCanvasMouseDown = (e: React.MouseEvent) => {
        if (selectionMode !== 'selecting' || mapMode !== '2d') return;
        const pos = getMousePos(e);
        setInteractionMode('drawing');
        dragStartPos.current = pos;
        setSelectionRect(null);
    };

    const handleMouseMove = useCallback((e: MouseEvent) => {
        if (interactionMode === 'idle' || !mapContainerRef.current) return;
        const pos = getMousePos(e);
        
        if (interactionMode === 'drawing') {
            setSelectionRect({
                x: Math.min(dragStartPos.current.x, pos.x),
                y: Math.min(dragStartPos.current.y, pos.y),
                width: Math.abs(pos.x - dragStartPos.current.x),
                height: Math.abs(pos.y - dragStartPos.current.y),
            });
        } else if ((interactionMode === 'moving' || interactionMode === 'resizing') && initialRectOnDrag.current) {
            const dx = pos.x - dragStartPos.current.x;
            const dy = pos.y - dragStartPos.current.y;
            let { x, y, width, height } = initialRectOnDrag.current;

            if (interactionMode === 'moving') {
                x += dx;
                y += dy;
            } else if (activeHandle) {
                 if (activeHandle.includes('l')) { x += dx; width -= dx; }
                 if (activeHandle.includes('r')) { width += dx; }
                 if (activeHandle.includes('t')) { y += dy; height -= dy; }
                 if (activeHandle.includes('b')) { height += dy; }
            }
            if (width < 0) { x += width; width = -width; }
            if (height < 0) { y += height; height = -height; }
            setSelectionRect({ x, y, width, height });
        }
      }, [interactionMode, activeHandle]);
      
      const handleMouseUp = useCallback(() => {
        if (interactionMode === 'idle') return;
        if (selectionRect && (selectionRect.width < 10 || selectionRect.height < 10)) {
            setSelectionRect(null);
        }
        setInteractionMode('idle');
        setActiveHandle(null);
      }, [interactionMode, selectionRect]);
    
      useEffect(() => {
        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);
        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        }
      }, [handleMouseMove, handleMouseUp]);


    const handleConfirm = () => {
        if (!selectionRect || !mapContainerRef.current) return;
        setIsCapturing(true);

        setTimeout(() => {
            if (typeof html2canvas !== 'undefined' && mapContainerRef.current) {
                html2canvas(mapContainerRef.current, { 
                    useCORS: true, 
                    logging: false,
                    onclone: (doc: Document) => {
                        const controls = doc.querySelector('.leaflet-control-container') as HTMLElement | null;
                        if(controls) controls.style.display = 'none';
                    }
                }).then((canvas: HTMLCanvasElement) => {
                    const croppedCanvas = document.createElement('canvas');
                    const croppedCtx = croppedCanvas.getContext('2d');
                    if (!croppedCtx) return;
                    croppedCanvas.width = selectionRect.width;
                    croppedCanvas.height = selectionRect.height;
                    croppedCtx.drawImage(canvas, selectionRect.x, selectionRect.y, selectionRect.width, selectionRect.height, 0, 0, selectionRect.width, selectionRect.height);
                    onSelectionEnd(croppedCanvas.toDataURL('image/png'));
                    setIsCapturing(false);
                }).catch(() => setIsCapturing(false));
            } else {
                setIsCapturing(false);
            }
        }, 50); // Small delay for React to re-render and hide UI elements
    };

    const handleCancel = () => {
        onSelectionCancel();
    };

    const getHandleCursor = (handle: ResizeHandle) => {
        switch (handle) {
          case 'tl': case 'br': return 'nwse-resize';
          case 'tr': case 'bl': return 'nesw-resize';
          case 't': case 'b': return 'ns-resize';
          case 'l': case 'r': return 'ew-resize';
          default: return 'default';
        }
    };
    
    const cursorStyle = selectionMode === 'selecting' && mapMode === '2d' ? 'crosshair' : 'grab';

    return (
        <div className="w-full h-full rounded-lg relative flex flex-col bg-neutral-900">
            <div className="flex-shrink-0 flex items-center justify-between p-2 bg-neutral-900 rounded-t-lg border-b border-neutral-800/50">
                <div className="flex items-center gap-2">
                    <ModeButton title="2D" isActive={mapMode === '2d'} onClick={() => setMapMode('2d')} disabled={selectionMode === 'selecting'}>
                        <MapPinIcon className="h-5 w-5"/> 2D
                    </ModeButton>
                    <ModeButton title="3D" isActive={mapMode === '3d'} onClick={() => setMapMode('3d')} disabled={selectionMode === 'selecting'}>
                        <SatelliteIcon className="h-5 w-5"/> 3D
                    </ModeButton>
                    <ModeButton title="Street View" isActive={mapMode === 'street'} onClick={() => setMapMode('street')} disabled={selectionMode === 'selecting'}>
                        <StreetViewIcon className="h-5 w-5"/> {language === 'vi' ? 'Đường phố' : 'Street'}
                    </ModeButton>
                </div>
                {selectionMode === 'selecting' && <p className="text-xs text-amber-400">{language === 'vi' ? 'Vẽ vùng chọn trên bản đồ 2D' : 'Draw selection on 2D map'}</p>}
            </div>

            <div 
                className="flex-1 relative"
                onMouseDown={interactionMode === 'idle' ? handleCanvasMouseDown : undefined}
            >
                <div style={{ display: mapMode === '2d' ? 'block' : 'none', width: '100%', height: '100%' }}>
                    <div ref={mapContainerRef} className="w-full h-full leaflet-dark" style={{cursor: cursorStyle}} />
                </div>
                
                {mapMode === '3d' && (
                    <iframe
                        key="3d-iframe"
                        src={satelliteUrl}
                        className="absolute inset-0 w-full h-full border-0"
                        loading="lazy"
                        onLoad={() => setIsIframeLoading(false)}
                    />
                )}
                {mapMode === 'street' && (
                    <iframe
                        key="street-iframe"
                        src={streetViewUrl}
                        className="absolute inset-0 w-full h-full border-0"
                        loading="lazy"
                        onLoad={() => setIsIframeLoading(false)}
                    />
                )}

                {isIframeLoading && (mapMode === '3d' || mapMode === 'street') && (
                    <div className="absolute inset-0 bg-neutral-900 flex items-center justify-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-amber-400"></div>
                    </div>
                )}
                
                {selectionMode === 'selecting' && mapMode === '2d' && !isCapturing && (
                    <div className="absolute inset-0 pointer-events-none z-10">
                        {interactionMode === 'idle' && !selectionRect ? (
                            <div className="absolute inset-0 bg-black/60 flex items-center justify-center pointer-events-auto" onMouseDown={handleCanvasMouseDown}>
                                <p className="text-white text-lg font-semibold bg-black/50 px-4 py-2 rounded-md animate-pulse pointer-events-none">
                                    {language === 'vi' ? 'Nhấp và kéo để chọn một khu vực' : 'Click and drag to select an area'}
                                </p>
                            </div>
                        ) : selectionRect && (
                            <>
                                <div
                                    className="absolute inset-0 bg-black/60"
                                    style={{
                                        clipPath: `polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 0%, ${selectionRect.x}px ${selectionRect.y}px, ${selectionRect.x}px ${selectionRect.y + selectionRect.height}px, ${selectionRect.x + selectionRect.width}px ${selectionRect.y + selectionRect.height}px, ${selectionRect.x + selectionRect.width}px ${selectionRect.y}px, ${selectionRect.x}px ${selectionRect.y}px)`
                                    }}
                                />
                                <div
                                    className="absolute border-2 border-dashed border-amber-500 pointer-events-auto"
                                    style={{ left: selectionRect.x, top: selectionRect.y, width: selectionRect.width, height: selectionRect.height, cursor: 'move' }}
                                    onMouseDown={(e) => handleInteractionStart(e)}
                                >
                                    {HANDLES.map(handle => (
                                        <div key={handle} className="absolute bg-white border border-neutral-900 rounded-full"
                                            style={{
                                                top: handle.includes('t') ? -5 : handle.includes('b') ? 'auto' : '50%',
                                                bottom: handle.includes('b') ? -5 : 'auto',
                                                left: handle.includes('l') ? -5 : handle.includes('r') ? 'auto' : '50%',
                                                right: handle.includes('r') ? -5 : 'auto',
                                                transform: `translate(${handle.includes('l') || handle.includes('r') ? 0 : -50}%, ${handle.includes('t') || handle.includes('b') ? 0 : -50}%)`,
                                                width: 10, height: 10,
                                                cursor: getHandleCursor(handle),
                                            }}
                                            onMouseDown={(e) => handleInteractionStart(e, handle)}
                                        />
                                    ))}
                                    <div className="absolute -top-12 right-0 flex gap-2 pointer-events-auto">
                                        <button onClick={handleCancel} className="px-3 py-1.5 bg-neutral-800 text-white rounded-md text-sm hover:bg-neutral-700">{language === 'vi' ? 'Hủy' : 'Cancel'}</button>
                                        <button onClick={handleConfirm} className="px-3 py-1.5 bg-amber-500 text-black font-semibold rounded-md text-sm hover:bg-amber-600">{language === 'vi' ? 'Xác nhận' : 'Confirm Cut'}</button>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>
                )}
                
                {(mapMode === '3d' || mapMode === 'street') && (
                    <div className="absolute bottom-2 left-2 bg-black/60 p-2 rounded-md text-xs text-neutral-300 pointer-events-none">
                        {language === 'vi' ? 'Chuyển sang chế độ 2D để chọn vị trí mới hoặc cắt vùng.' : 'Switch to 2D mode to select a new location or cut an area.'}
                    </div>
                )}
            </div>
        </div>
    );
};
