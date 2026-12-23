import React, { useState, useEffect } from 'react';
import { ZoomIn, ZoomOut, Move, RotateCcw, Check } from 'lucide-react';
import Modal from './Modal';

export default function PhotoCropModal({ open, onClose, photoDataUrl, onSave }) {
  const [zoom, setZoom] = useState(1.1);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);

  useEffect(() => {
    if (open) {
      setZoom(1.1);
      setOffsetX(0);
      setOffsetY(0);
    }
  }, [open, photoDataUrl]);

  const handleReset = () => {
    setZoom(1.1);
    setOffsetX(0);
    setOffsetY(0);
  };

  const handleSave = () => {
    onSave({
      dataUrl: photoDataUrl,
      zoom,
      x: offsetX,
      y: offsetY,
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Crop Profile Photo"
      subtitle="Adjust zoom and framing inside the circular avatar preview."
      maxWidth="max-w-md"
      footer={
        <>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl border border-border-warm bg-white text-sm font-semibold text-ink-secondary hover:bg-cream cursor-pointer"
          >
            <RotateCcw size={15} /> Reset
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-2xl border border-border-warm bg-white text-sm font-semibold text-ink hover:bg-cream cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-2xl bg-maroon text-white text-sm font-semibold hover:bg-maroon-hover shadow-sm cursor-pointer"
          >
            <Check size={16} /> Use Photo
          </button>
        </>
      }
    >
      <div className="flex flex-col items-center gap-5 py-2">
        <div className="relative w-56 h-56 rounded-3xl bg-[#26141A]/90 flex items-center justify-center overflow-hidden p-4">
          <div className="w-48 h-48 rounded-full overflow-hidden ring-4 ring-gold shadow-[0_0_0_9999px_rgba(38,20,26,0.52)] bg-cream-soft">
            {photoDataUrl && (
              <img
                src={photoDataUrl}
                alt="Crop preview"
                className="w-full h-full object-cover select-none"
                style={{
                  transform: `scale(${zoom}) translate(${offsetX}%, ${offsetY}%)`,
                }}
              />
            )}
          </div>
        </div>

        <div className="w-full space-y-3.5 bg-cream-soft border border-border-warm rounded-2xl p-4">
          <div>
            <div className="flex items-center justify-between text-xs font-semibold text-ink-secondary mb-1.5">
              <span className="inline-flex items-center gap-1.5">
                <ZoomIn size={14} className="text-maroon" /> Zoom
              </span>
              <span className="tabular-nums text-maroon">{Math.round(zoom * 100)}%</span>
            </div>
            <div className="flex items-center gap-2">
              <ZoomOut size={14} className="text-ink-muted" />
              <input
                type="range"
                min="1"
                max="2.4"
                step="0.05"
                value={zoom}
                onChange={(e) => setZoom(parseFloat(e.target.value))}
                className="flex-1 accent-maroon cursor-pointer"
              />
              <ZoomIn size={14} className="text-ink-muted" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-ink-secondary mb-1">
                <span className="inline-flex items-center gap-1">
                  <Move size={13} className="text-sky" /> Horizontal
                </span>
                <span className="tabular-nums">{offsetX}%</span>
              </div>
              <input
                type="range"
                min="-30"
                max="30"
                step="1"
                value={offsetX}
                onChange={(e) => setOffsetX(parseInt(e.target.value, 10))}
                className="w-full accent-sky cursor-pointer"
              />
            </div>
            <div>
              <div className="flex items-center justify-between text-xs font-semibold text-ink-secondary mb-1">
                <span>Vertical</span>
                <span className="tabular-nums">{offsetY}%</span>
              </div>
              <input
                type="range"
                min="-30"
                max="30"
                step="1"
                value={offsetY}
                onChange={(e) => setOffsetY(parseInt(e.target.value, 10))}
                className="w-full accent-sky cursor-pointer"
              />
            </div>
          </div>
        </div>
        <p className="text-[11px] text-ink-muted text-center">
          Preview is stored locally in your browser session (no server upload in this prototype).
        </p>
      </div>
    </Modal>
  );
}
