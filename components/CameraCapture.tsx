import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Language } from '../types';
import { XIcon, CameraIcon } from './Icons';

interface CameraCaptureProps {
  isOpen: boolean;
  onClose: () => void;
  onCapture: (file: File) => void;
  language: Language;
}

const dataURLtoFile = (dataurl: string, filename: string): File => {
    const arr = dataurl.split(',');
    const mimeMatch = arr[0].match(/:(.*?);/);
    if (!mimeMatch) {
        throw new Error('Invalid data URL');
    }
    const mime = mimeMatch[1];
    const bstr = atob(arr[1]);
    let n = bstr.length;
    const u8arr = new Uint8Array(n);
    while(n--){
        u8arr[n] = bstr.charCodeAt(n);
    }
    return new File([u8arr], filename, {type:mime});
}

export const CameraCapture: React.FC<CameraCaptureProps> = ({ isOpen, onClose, onCapture, language }) => {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const stopStream = useCallback(() => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
  }, [stream]);

  useEffect(() => {
    if (isOpen) {
      setError(null);
      setCapturedImage(null);
      navigator.mediaDevices.getUserMedia({ video: true })
        .then(mediaStream => {
          setStream(mediaStream);
          if (videoRef.current) {
            videoRef.current.srcObject = mediaStream;
          }
        })
        .catch(err => {
          console.error("Camera error:", err);
          setError(language === 'vi' ? 'Không thể truy cập camera. Vui lòng kiểm tra quyền.' : 'Could not access camera. Please check permissions.');
        });
    } else {
      stopStream();
    }

    return () => {
      stopStream();
    };
  }, [isOpen, language, stopStream]);

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        setCapturedImage(canvas.toDataURL('image/png'));
      }
    }
  };

  const handleUsePhoto = () => {
    if (capturedImage) {
      const file = dataURLtoFile(capturedImage, `capture-${Date.now()}.png`);
      onCapture(file);
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
  };
  
  const handleClose = () => {
      stopStream();
      onClose();
  }

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in" onClick={handleClose}>
      <div className="bg-neutral-900 rounded-lg shadow-2xl w-full max-w-2xl h-full max-h-[80vh] flex flex-col overflow-hidden" onClick={e => e.stopPropagation()}>
        <header className="p-4 border-b border-neutral-800 flex items-center justify-between flex-shrink-0">
          <h2 className="text-lg font-bold text-white">{language === 'vi' ? 'Chụp ảnh' : 'Capture Photo'}</h2>
          <button onClick={handleClose} className="text-neutral-400 hover:text-white transition-colors">
            <XIcon className="h-6 w-6" />
          </button>
        </header>
        <main className="flex-1 bg-black flex items-center justify-center relative">
          {error && <div className="text-red-400 p-4 text-center">{error}</div>}
          {!error && (
            <>
              <video ref={videoRef} autoPlay playsInline className={`w-full h-full object-contain ${capturedImage ? 'hidden' : ''}`} />
              <canvas ref={canvasRef} className="hidden" />
              {capturedImage && <img src={capturedImage} alt="Captured" className="w-full h-full object-contain" />}
            </>
          )}
        </main>
        <footer className="p-4 border-t border-neutral-800 flex-shrink-0 flex items-center justify-center">
            {!error && (
                capturedImage ? (
                    <div className="flex items-center gap-4">
                        <button onClick={handleRetake} className="px-6 py-2 bg-neutral-700 rounded-md hover:bg-neutral-600 font-semibold">{language === 'vi' ? 'Chụp lại' : 'Retake'}</button>
                        <button onClick={handleUsePhoto} className="px-6 py-2 bg-amber-500 text-black rounded-md hover:bg-amber-600 font-semibold">{language === 'vi' ? 'Sử dụng ảnh' : 'Use Photo'}</button>
                    </div>
                ) : (
                    <button onClick={handleCapture} className="p-4 bg-white rounded-full transition-transform hover:scale-105">
                        <CameraIcon className="h-8 w-8 text-black" />
                    </button>
                )
            )}
        </footer>
      </div>
    </div>
  );
};