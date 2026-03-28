"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, X, Image } from "lucide-react";
import { cn } from "@/lib/utils";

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
    accept: {
      "image/jpeg": [],
      "image/png": [],
      "image/webp": [],
      "image/gif": [],
    },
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
      <div className="relative w-full aspect-[4/3] overflow-hidden border border-[#C9A84C]/30 group">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={preview}
          alt="Moodboard preview"
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <button
            onClick={handleClear}
            className="flex items-center gap-2 px-4 py-2 bg-black/80 border border-white/20 text-white text-xs tracking-widest uppercase hover:border-[#C9A84C]/50 transition-colors"
          >
            <X size={12} />
            Remove
          </button>
        </div>
        <div className="absolute bottom-0 left-0 right-0 px-4 py-2 bg-gradient-to-t from-black/80 to-transparent">
          <p className="text-xs text-white/60 truncate">{selectedFile.name}</p>
        </div>
      </div>
    );
  }

  return (
    <div
      {...getRootProps()}
      className={cn(
        "relative w-full aspect-[4/3] border-2 border-dashed cursor-pointer transition-all duration-300",
        "flex flex-col items-center justify-center gap-4",
        "hover:border-[#C9A84C]/50 hover:bg-[#C9A84C]/[0.02]",
        isDragActive
          ? "border-[#C9A84C] bg-[#C9A84C]/[0.05]"
          : "border-white/10 bg-white/[0.01]"
      )}
    >
      <input {...getInputProps()} />

      <div
        className={cn(
          "w-14 h-14 flex items-center justify-center border transition-colors duration-300",
          isDragActive ? "border-[#C9A84C] text-[#C9A84C]" : "border-white/20 text-white/30"
        )}
      >
        {isDragActive ? <Upload size={24} /> : <Image size={24} />}
      </div>

      <div className="text-center px-8">
        <p className="text-sm text-white/60">
          {isDragActive ? "Drop your moodboard here" : "Drag & drop your moodboard"}
        </p>
        <p className="text-xs text-white/30 mt-1">
          or click to browse — PNG, JPG, WEBP up to 10MB
        </p>
      </div>

      <p className="text-[10px] tracking-widest uppercase text-white/20">
        Pinterest screenshots · Instagram saves · Editorial images
      </p>
    </div>
  );
}
