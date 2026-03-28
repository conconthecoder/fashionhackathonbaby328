"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { X } from "lucide-react";

interface MoodboardUploadProps {
  onFileSelected: (file: File) => void;
  onFileClear: () => void;
  selectedFile?: File | null;
}

export default function MoodboardUpload({
  onFileSelected,
  onFileClear,
  selectedFile,
}: MoodboardUploadProps) {
  const [preview, setPreview] = useState<string | null>(null);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target?.result as string);
      reader.readAsDataURL(file);
      onFileSelected(file);
    },
    [onFileSelected]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/jpeg": [], "image/png": [], "image/webp": [], "image/gif": [] },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
  });

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    setPreview(null);
    onFileClear();
  };

  if (preview && selectedFile) {
    return (
      <div className="relative w-full aspect-video overflow-hidden border border-white/10 group">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={preview} alt="Moodboard" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <button
            onClick={handleClear}
            className="flex items-center gap-2 px-4 py-2 bg-black border border-white/20 text-white text-xs tracking-widest uppercase hover:border-white/40 transition-colors"
          >
            <X size={11} />
            Remove
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      {...getRootProps()}
      className={`relative w-full aspect-video border cursor-pointer transition-all flex flex-col items-center justify-center gap-3
        ${isDragActive ? "border-white/40 bg-white/[0.03]" : "border-white/10 bg-white/[0.01] hover:border-white/20"}`}
    >
      <input {...getInputProps()} />
      <p className="text-sm text-white/40">
        {isDragActive ? "Drop it" : "Click or drag to upload"}
      </p>
      <p className="text-[11px] text-white/20">PNG, JPG, WEBP — up to 10MB</p>
    </div>
  );
}
