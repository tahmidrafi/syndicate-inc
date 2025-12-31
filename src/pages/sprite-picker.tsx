import React, { useState, useRef, useEffect } from 'react';
import Head from 'next/head';

const SpritePicker = () => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [imageSrc, setImageSrc] = useState('/img/business-sprites.png');
    const [image, setImage] = useState<HTMLImageElement | null>(null);
    const [selection, setSelection] = useState<{ x: number, y: number, w: number, h: number } | null>(null);
    const [allSelections, setAllSelections] = useState<{ x: number, y: number, w: number, h: number }[]>([]);

    const [isDragging, setIsDragging] = useState(false);
    const [startPos, setStartPos] = useState({ x: 0, y: 0 });

    useEffect(() => {
        const img = new Image();
        img.src = imageSrc;
        img.onload = () => {
            setImage(img);
            setSelection(null);
            setAllSelections([]);
            draw(img, null, []);
        };
    }, [imageSrc]);

    const draw = (img: HTMLImageElement, sel: { x: number, y: number, w: number, h: number } | null, allSels: { x: number, y: number, w: number, h: number }[]) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        canvas.width = img.width;
        canvas.height = img.height;

        // Draw Image
        ctx.drawImage(img, 0, 0);

        // Draw all saved selections
        allSels.forEach((s, i) => {
            ctx.strokeStyle = '#00FF88';
            ctx.lineWidth = 2;
            ctx.strokeRect(s.x, s.y, s.w, s.h);

            // Label
            ctx.fillStyle = '#00FF88';
            ctx.font = 'bold 12px monospace';
            ctx.fillText(`${i + 1}`, s.x + 4, s.y + 14);
        });

        // Draw Current Selection
        if (sel) {
            ctx.strokeStyle = '#FFD700';
            ctx.lineWidth = 3;
            ctx.strokeRect(sel.x, sel.y, sel.w, sel.h);

            // Dim surrounding
            ctx.fillStyle = 'rgba(0,0,0,0.4)';
            ctx.fillRect(0, 0, canvas.width, sel.y); // Top
            ctx.fillRect(0, sel.y + sel.h, canvas.width, canvas.height - (sel.y + sel.h)); // Bottom
            ctx.fillRect(0, sel.y, sel.x, sel.h); // Left
            ctx.fillRect(sel.x + sel.w, sel.y, canvas.width - (sel.x + sel.w), sel.h); // Right

            // Draw Dimensions Text
            ctx.fillStyle = '#FFD700';
            ctx.font = 'bold 14px monospace';
            ctx.shadowColor = 'black';
            ctx.shadowBlur = 4;
            ctx.fillText(`${sel.w} × ${sel.h}`, sel.x, sel.y - 5);
        }
    };

    const onMouseDown = (e: React.MouseEvent) => {
        const rect = canvasRef.current?.getBoundingClientRect();
        if (!rect) return;
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;

        setIsDragging(true);
        setStartPos({ x, y });
        setSelection({ x, y, w: 0, h: 0 });
    };

    const onMouseMove = (e: React.MouseEvent) => {
        if (!isDragging) return;

        const rect = canvasRef.current?.getBoundingClientRect();
        if (!rect) return;
        const currentX = e.clientX - rect.left;
        const currentY = e.clientY - rect.top;

        const x = Math.min(startPos.x, currentX);
        const y = Math.min(startPos.y, currentY);
        const w = Math.abs(currentX - startPos.x);
        const h = Math.abs(currentY - startPos.y);

        const newSel = { x: Math.floor(x), y: Math.floor(y), w: Math.floor(w), h: Math.floor(h) };
        setSelection(newSel);
        if (image) draw(image, newSel, allSelections);
    };

    const onMouseUp = () => {
        setIsDragging(false);
    };

    const saveSelection = () => {
        if (selection && selection.w > 5 && selection.h > 5) {
            const newAll = [...allSelections, selection];
            setAllSelections(newAll);
            if (image) draw(image, null, newAll);
            setSelection(null);
        }
    };

    const clearSelections = () => {
        setAllSelections([]);
        setSelection(null);
        if (image) draw(image, null, []);
    };

    const copyToClipboard = () => {
        const text = allSelections.map((s, i) =>
            `  { id: ${i + 1}, x: ${s.x}, y: ${s.y}, w: ${s.w}, h: ${s.h} },`
        ).join('\n');
        navigator.clipboard.writeText(`[\n${text}\n]`);
    };

    return (
        <div className="min-h-screen bg-slate-900 p-6 text-white">
            <Head>
                <title>Sprite Picker - Syndicate Inc</title>
            </Head>
            <div className="flex gap-6">
                {/* Left Panel */}
                <div className="w-80 shrink-0 space-y-4">
                    <h1 className="text-2xl font-bold text-yellow-400">🎯 Sprite Picker</h1>
                    <p className="text-sm text-slate-400">Drag on the sprite sheet to select regions. Save each selection to build your sprite map.</p>

                    {/* Image Source */}
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-500 uppercase">Sprite Sheet</label>
                        <select
                            value={imageSrc}
                            onChange={(e) => setImageSrc(e.target.value)}
                            className="w-full rounded bg-slate-800 p-2 text-white border border-slate-700"
                        >
                            <option value="/img/business-sprites.png">Business Icons</option>
                            <option value="/img/avatar-sprites.png">Avatars</option>
                            <option value="/img/staff-sprites.png">Staff Avatars</option>
                            <option value="/img/rank-sprites.png">Rank Icons</option>
                            <option value="/img/ui-sprites.png">UI Controls</option>
                            <option value="/img/nav-sprites.png">Navigation Icons</option>
                            <option value="/img/status-sprites.png">Status Icons</option>
                        </select>
                    </div>

                    {/* Current Selection */}
                    <div className="rounded bg-slate-800 p-4 border border-slate-700">
                        <h2 className="mb-2 font-mono text-xs uppercase text-slate-500">Current Selection</h2>
                        {selection && selection.w > 0 ? (
                            <div className="space-y-2">
                                <div className="font-mono text-sm text-yellow-400 select-all bg-slate-900 p-2 rounded">
                                    {`{ x: ${selection.x}, y: ${selection.y}, w: ${selection.w}, h: ${selection.h} }`}
                                </div>
                                <button
                                    onClick={saveSelection}
                                    className="w-full rounded bg-green-600 p-2 text-sm font-bold hover:bg-green-500"
                                >
                                    ✓ Save Selection
                                </button>
                            </div>
                        ) : (
                            <div className="text-slate-500 text-sm">Drag on canvas to select...</div>
                        )}
                    </div>

                    {/* All Selections */}
                    <div className="rounded bg-slate-800 p-4 border border-slate-700">
                        <div className="flex items-center justify-between mb-2">
                            <h2 className="font-mono text-xs uppercase text-slate-500">Saved Sprites ({allSelections.length})</h2>
                            {allSelections.length > 0 && (
                                <button onClick={clearSelections} className="text-xs text-red-400 hover:text-red-300">Clear</button>
                            )}
                        </div>
                        {allSelections.length > 0 ? (
                            <div className="space-y-2">
                                <div className="max-h-48 overflow-y-auto bg-slate-900 p-2 rounded font-mono text-xs text-green-400 select-all">
                                    {allSelections.map((s, i) => (
                                        <div key={i}>{`${i + 1}. x:${s.x} y:${s.y} w:${s.w} h:${s.h}`}</div>
                                    ))}
                                </div>
                                <button
                                    onClick={copyToClipboard}
                                    className="w-full rounded bg-blue-600 p-2 text-sm font-bold hover:bg-blue-500"
                                >
                                    📋 Copy All as JSON
                                </button>
                            </div>
                        ) : (
                            <div className="text-slate-500 text-sm">No sprites saved yet</div>
                        )}
                    </div>
                </div>

                {/* Canvas */}
                <div className="overflow-auto border-2 border-yellow-500/30 bg-slate-800 shadow-2xl rounded-lg max-h-[80vh]">
                    <canvas
                        ref={canvasRef}
                        onMouseDown={onMouseDown}
                        onMouseMove={onMouseMove}
                        onMouseUp={onMouseUp}
                        onMouseLeave={onMouseUp}
                        className="cursor-crosshair"
                    />
                </div>
            </div>
        </div>
    );
};

export default SpritePicker;
