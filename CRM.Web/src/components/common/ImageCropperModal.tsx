import React, { useState, useRef, useEffect } from 'react';
import { X, ZoomIn, ZoomOut, Check, RotateCw, Move } from 'lucide-react';

interface ImageCropperModalProps {
    isOpen: boolean;
    onClose: () => void;
    imageSrc: string;
    onCrop: (file: File) => void;
}

export const ImageCropperModal: React.FC<ImageCropperModalProps> = ({ isOpen, onClose, imageSrc, onCrop }) => {
    const [zoom, setZoom] = useState(1);
    const [position, setPosition] = useState({ x: 0, y: 0 });
    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
    const imgRef = useRef<HTMLImageElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    // Reset state when a new image is loaded
    useEffect(() => {
        if (isOpen) {
            setZoom(1);
            setPosition({ x: 0, y: 0 });
        }
    }, [isOpen, imageSrc]);

    if (!isOpen) return null;

    const handleMouseDown = (e: React.MouseEvent | React.TouchEvent) => {
        setIsDragging(true);
        const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
        const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
        setDragStart({ x: clientX - position.x, y: clientY - position.y });
    };

    const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
        if (!isDragging) return;
        const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
        const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
        setPosition({
            x: clientX - dragStart.x,
            y: clientY - dragStart.y
        });
    };

    const handleMouseUp = () => {
        setIsDragging(false);
    };

    const handleConfirm = () => {
        if (!imgRef.current || !containerRef.current) return;

        const canvas = document.createElement('canvas');
        const size = 300; // Output size 300x300
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');

        if (ctx) {
            ctx.fillStyle = 'white';
            ctx.fillRect(0, 0, size, size);

            const container = containerRef.current.getBoundingClientRect();
            const cropBoxSize = Math.min(container.width, container.height) * 0.8;
            const scale = (imgRef.current.naturalWidth / imgRef.current.width) / zoom;

            // Calculate the source coordinates on the natural image
            // This is a simplified version of the crop logic
            const sourceX = (imgRef.current.width / 2 - position.x - cropBoxSize / 2) * (imgRef.current.naturalWidth / (imgRef.current.width * zoom));
            const sourceY = (imgRef.current.height / 2 - position.y - cropBoxSize / 2) * (imgRef.current.naturalHeight / (imgRef.current.height * zoom));
            const sourceSize = cropBoxSize * (imgRef.current.naturalWidth / (imgRef.current.width * zoom));

            ctx.drawImage(
                imgRef.current,
                sourceX, sourceY, sourceSize, sourceSize,
                0, 0, size, size
            );

            // Compress to stay under 75KB
            canvas.toBlob((blob) => {
                if (blob) {
                    const file = new File([blob], 'photo.jpg', { type: 'image/jpeg' });
                    onCrop(file);
                    onClose();
                }
            }, 'image/jpeg', 0.8);
        }
    };

    return (
        <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-slate-900/90 backdrop-blur-md animate-in fade-in duration-300 p-4">
            <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden flex flex-col animate-in zoom-in-95 duration-300">
                {/* Header */}
                <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center">
                    <div>
                        <h3 className="text-lg font-black text-slate-900 uppercase tracking-tight">Crop Profile Photo</h3>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5">Adjust image to fit the circle</p>
                    </div>
                    <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-slate-600 transition-colors">
                        <X size={20} />
                    </button>
                </div>

                {/* Cropping Area */}
                <div
                    ref={containerRef}
                    className="relative aspect-square w-full bg-slate-950 overflow-hidden cursor-move touch-none"
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    onMouseLeave={handleMouseUp}
                    onTouchStart={handleMouseDown}
                    onTouchMove={handleMouseMove}
                    onTouchEnd={handleMouseUp}
                >
                    <div className="absolute inset-0 flex items-center justify-center">
                        <img
                            ref={imgRef}
                            src={imageSrc}
                            alt="To crop"
                            style={{
                                transform: `translate(${position.x}px, ${position.y}px) scale(${zoom})`,
                                maxWidth: 'none',
                                transition: isDragging ? 'none' : 'transform 0.1s ease-out'
                            }}
                            className="max-w-none"
                            draggable={false}
                        />
                    </div>

                    {/* Mask Overlay */}
                    <div className="absolute inset-0 pointer-events-none ring-[1000px] ring-black/60">
                        <div className="absolute inset-0 border-2 border-white/50 rounded-full shadow-[0_0_0_2px_rgba(0,0,0,0.5),inset_0_0_30px_rgba(0,0,0,0.2)]"
                            style={{ width: '80%', height: '80%', top: '10%', left: '10%' }}>
                            <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-white/20 backdrop-blur text-[8px] font-black text-white px-2 py-0.5 rounded uppercase tracking-widest">
                                Preview Area
                            </div>
                        </div>
                    </div>

                    <div className="absolute bottom-4 left-4 p-2 bg-black/40 backdrop-blur rounded-lg text-white/70">
                        <Move size={16} />
                    </div>
                </div>

                {/* Controls */}
                <div className="p-6 space-y-6">
                    <div className="space-y-3">
                        <div className="flex justify-between items-center">
                            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Zoom Level</span>
                            <span className="text-xs font-black text-indigo-600">{(zoom * 100).toFixed(0)}%</span>
                        </div>
                        <div className="flex items-center gap-4">
                            <button onClick={() => setZoom(Math.max(0.5, zoom - 0.1))} className="p-2 text-slate-400 hover:text-indigo-600 transition-colors">
                                <ZoomOut size={18} />
                            </button>
                            <input
                                type="range"
                                min="0.5"
                                max="3"
                                step="0.01"
                                value={zoom}
                                onChange={(e) => setZoom(parseFloat(e.target.value))}
                                className="flex-1 h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                            />
                            <button onClick={() => setZoom(Math.min(3, zoom + 0.1))} className="p-2 text-slate-400 hover:text-indigo-600 transition-colors">
                                <ZoomIn size={18} />
                            </button>
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <button
                            onClick={onClose}
                            className="flex-1 px-6 py-3 border-2 border-slate-100 text-slate-600 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-slate-50 transition-all active:scale-95"
                        >
                            Cancel
                        </button>
                        <button
                            onClick={handleConfirm}
                            className="flex-[2] px-6 py-3 bg-indigo-600 text-white rounded-xl text-xs font-black uppercase tracking-widest hover:bg-indigo-700 shadow-lg shadow-indigo-200 transition-all active:scale-95 flex items-center justify-center gap-2"
                        >
                            <Check size={16} strokeWidth={3} />
                            Apply Crop
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
