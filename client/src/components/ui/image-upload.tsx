import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Trash, Upload } from "lucide-react";

interface ImageUploadProps {
  value: string | null;
  onChange: (value: string | null) => void;
  maxSize?: number; // in MB
}

export function ImageUpload({ value, onChange, maxSize = 2 }: ImageUploadProps) {
  const [dragActive, setDragActive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const validateFile = (file: File) => {
    // Check if file is an image
    if (!file.type.startsWith("image/")) {
      setError("O arquivo deve ser uma imagem");
      return false;
    }

    // Check file size
    if (file.size > maxSize * 1024 * 1024) {
      setError(`A imagem deve ter no máximo ${maxSize}MB`);
      return false;
    }

    setError(null);
    return true;
  };

  const handleFileDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      const file = e.dataTransfer.files[0];
      
      if (validateFile(file)) {
        const reader = new FileReader();
        reader.onload = (event) => {
          if (event.target && event.target.result) {
            onChange(event.target.result as string);
          }
        };
        reader.readAsDataURL(file);
      }
      e.dataTransfer.clearData();
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      
      if (validateFile(file)) {
        const reader = new FileReader();
        reader.onload = (event) => {
          if (event.target && event.target.result) {
            onChange(event.target.result as string);
          }
        };
        reader.readAsDataURL(file);
      }
    }
  };

  return (
    <div className="w-full">
      {value ? (
        <div className="relative w-full h-60 bg-muted rounded-md overflow-hidden">
          <img
            src={value}
            alt="Uploaded image"
            className="w-full h-full object-contain"
          />
          <Button
            type="button"
            variant="destructive"
            size="sm"
            className="absolute top-2 right-2"
            onClick={() => onChange(null)}
          >
            <Trash className="h-4 w-4" />
          </Button>
        </div>
      ) : (
        <div
          className={`w-full h-60 border-2 border-dashed rounded-md flex flex-col items-center justify-center p-4 transition-colors ${
            dragActive ? "border-primary bg-primary/10" : "border-muted-foreground/25 hover:border-muted-foreground/50"
          }`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleFileDrop}
        >
          <Upload className="h-10 w-10 text-muted-foreground mb-2" />
          <p className="text-sm text-muted-foreground text-center mb-2">
            Arraste uma imagem aqui ou clique para selecionar
          </p>
          <p className="text-xs text-muted-foreground text-center mb-4">
            PNG, JPG ou GIF (máx. {maxSize}MB)
          </p>
          <input
            id="file-upload"
            type="file"
            className="hidden"
            accept="image/*"
            onChange={handleFileChange}
          />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => document.getElementById("file-upload")?.click()}
          >
            Selecionar arquivo
          </Button>
          {error && (
            <p className="text-xs text-destructive mt-2">{error}</p>
          )}
        </div>
      )}
    </div>
  );
}