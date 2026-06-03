import { useState, useEffect, useRef } from 'react';
import GlassCard from './GlassCard';
import { ZoomIn, Move, Image as ImageIcon, Check, X } from 'lucide-react';

export const ImageCropper = ({
  imageSrc, // Base64 or local URL
  onCropComplete, // Callback returning base64 cropped output
  onCancel,
  aspectRatio = 'circle' // 'circle' or 'square'
}) => {
  const canvasRef = useRef(null);
  const [zoom, setZoom] = useState(1.0);
  const [offsetX, setOffsetX] = useState(0);
  const [offsetY, setOffsetY] = useState(0);
  const [image, setImage] = useState(null);

  useEffect(() => {
    if (!imageSrc) return;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      setImage(img);
      // Reset panning offsets
      setOffsetX(0);
      setOffsetY(0);
      setZoom(1.0);
    };
    img.src = imageSrc;
  }, [imageSrc]);

  // Redraw the canvas on zoom/offset changes
  useEffect(() => {
    if (!image || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const size = 300;
    
    // Clear canvas
    ctx.clearRect(0, 0, size, size);
    
    // Fill background black
    ctx.fillStyle = '#090b11';
    ctx.fillRect(0, 0, size, size);

    // Save state
    ctx.save();

    // Create mask (Circle or Square)
    ctx.beginPath();
    if (aspectRatio === 'circle') {
      ctx.arc(size / 2, size / 2, size / 2 - 10, 0, Math.PI * 2);
    } else {
      ctx.rect(10, 10, size - 20, size - 20);
    }
    ctx.clip();

    // Calculate image render dimensions preserving original aspect ratio
    const imgRatio = image.width / image.height;
    let renderW, renderH;

    if (imgRatio > 1) {
      renderH = size * zoom;
      renderW = size * imgRatio * zoom;
    } else {
      renderW = size * zoom;
      renderH = (size / imgRatio) * zoom;
    }

    // Centered coordinates + offsets
    const x = (size - renderW) / 2 + offsetX;
    const y = (size - renderH) / 2 + offsetY;

    ctx.drawImage(image, x, y, renderW, renderH);

    // Restore to draw border outside clip
    ctx.restore();

    // Draw masking boundary guide
    ctx.strokeStyle = '#06b6d4';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    if (aspectRatio === 'circle') {
      ctx.arc(size / 2, size / 2, size / 2 - 10, 0, Math.PI * 2);
    } else {
      ctx.rect(10, 10, size - 20, size - 20);
    }
    ctx.stroke();

  }, [image, zoom, offsetX, offsetY, aspectRatio]);

  const handleCrop = () => {
    if (!canvasRef.current) return;
    
    // We create a secondary hidden canvas to extract only the cropped content
    const exportSize = aspectRatio === 'circle' ? 400 : 500;
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = exportSize;
    exportCanvas.height = exportSize;
    const exportCtx = exportCanvas.getContext('2d');

    // Fill background transparent or solid black
    exportCtx.clearRect(0, 0, exportSize, exportSize);
    
    // If circle, we clip the exported canvas
    exportCtx.save();
    exportCtx.beginPath();
    if (aspectRatio === 'circle') {
      exportCtx.arc(exportSize / 2, exportSize / 2, exportSize / 2, 0, Math.PI * 2);
      exportCtx.clip();
    }

    // Draw the image exactly matching the display canvas settings
    const size = 300;
    const scaleFactor = exportSize / size;
    const imgRatio = image.width / image.height;
    let renderW, renderH;

    if (imgRatio > 1) {
      renderH = exportSize * zoom;
      renderW = exportSize * imgRatio * zoom;
    } else {
      renderW = exportSize * zoom;
      renderH = (exportSize / imgRatio) * zoom;
    }

    const x = (exportSize - renderW) / 2 + (offsetX * scaleFactor);
    const y = (exportSize - renderH) / 2 + (offsetY * scaleFactor);

    exportCtx.drawImage(image, x, y, renderW, renderH);
    exportCtx.restore();

    const base64Cropped = exportCanvas.toDataURL('image/png');
    onCropComplete(base64Cropped);
  };

  return (
    <GlassCard className="max-w-[420px] mx-auto glow-cyan mt-6" glowColor="cyan">
      <div className="flex justify-between items-center mb-4 border-b border-white/10 pb-2">
        <h3 className="font-display font-semibold text-lg text-white flex items-center gap-2">
          <ImageIcon className="w-5 h-5 text-cyan-400" />
          Edit & Crop Photo
        </h3>
        <button onClick={onCancel} className="text-gray-400 hover:text-white transition">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex flex-col items-center gap-4">
        {/* Real-time Render Canvas */}
        <div className="relative rounded-xl overflow-hidden bg-space-black border border-white/15 p-1">
          <canvas
            ref={canvasRef}
            width={300}
            height={300}
            className="rounded-lg shadow-[0_0_15px_rgba(0,0,0,0.5)]"
          />
        </div>

        {/* Adjustments Controls */}
        <div className="w-full space-y-4 px-2">
          {/* Zoom Slider */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-gray-400">
              <span className="flex items-center gap-1"><ZoomIn className="w-3.5 h-3.5 text-cyan-400" /> Zoom / Scale</span>
              <span>{Math.round(zoom * 100)}%</span>
            </div>
            <input
              type="range"
              min="1.0"
              max="3.0"
              step="0.05"
              value={zoom}
              onChange={(e) => {
                setZoom(parseFloat(e.target.value));
                // Automatically reset offsets slightly on zoom change if out of boundaries
              }}
              className="w-full accent-cyan-400 cursor-pointer h-1.5 rounded bg-white/15"
            />
          </div>

          {/* Pan Horizontal Slider */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-gray-400">
              <span className="flex items-center gap-1"><Move className="w-3.5 h-3.5 text-violet-400" /> Shift Horizontal (X)</span>
              <span>{offsetX}px</span>
            </div>
            <input
              type="range"
              min="-150"
              max="150"
              step="1"
              value={offsetX}
              onChange={(e) => setOffsetX(parseInt(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer h-1.5 rounded bg-white/15"
            />
          </div>

          {/* Pan Vertical Slider */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-gray-400">
              <span className="flex items-center gap-1"><Move className="w-3.5 h-3.5 text-violet-400" /> Shift Vertical (Y)</span>
              <span>{offsetY}px</span>
            </div>
            <input
              type="range"
              min="-150"
              max="150"
              step="1"
              value={offsetY}
              onChange={(e) => setOffsetY(parseInt(e.target.value))}
              className="w-full accent-cyan-400 cursor-pointer h-1.5 rounded bg-white/15"
            />
          </div>
        </div>

        {/* Buttons Action Group */}
        <div className="flex w-full gap-3 mt-2">
          <button
            onClick={onCancel}
            className="flex-1 py-2 px-4 rounded-lg bg-white/5 border border-white/10 hover:bg-white/10 text-gray-300 font-medium text-sm transition"
          >
            Cancel
          </button>
          <button
            onClick={handleCrop}
            className="flex-1 py-2 px-4 rounded-lg bg-gradient-to-r from-cyan-500 to-violet-500 hover:from-cyan-400 hover:to-violet-400 text-white font-medium text-sm transition flex items-center justify-center gap-1.5 shadow-[0_0_15px_rgba(6,182,212,0.3)]"
          >
            <Check className="w-4 h-4" /> Save Crop
          </button>
        </div>
      </div>
    </GlassCard>
  );
};

export default ImageCropper;
