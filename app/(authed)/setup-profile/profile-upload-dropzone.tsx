"use client";

import { useCallback, useMemo, useState } from "react";
import { UploadCloud } from "lucide-react";
import { useDropzone } from "react-dropzone";

export function ProfileUploadDropzone() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const onDrop = useCallback((acceptedFiles: File[]) => {
    setSelectedFile(acceptedFiles[0] ?? null);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    multiple: false,
    accept: {
      "application/pdf": [".pdf"],
      "application/msword": [".doc"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [
        ".docx",
      ],
    },
    maxSize: 10 * 1024 * 1024,
  });

  const helperText = useMemo(() => {
    if (!selectedFile) {
      return "PDF, DOCX up to 10MB";
    }

    const sizeInMb = selectedFile.size / (1024 * 1024);
    return `${selectedFile.name} • ${sizeInMb.toFixed(1)} MB`;
  }, [selectedFile]);

  return (
    <div
      {...getRootProps()}
      className={[
        "flex min-h-[124px] cursor-pointer flex-col items-center justify-center rounded-[22px] border border-dashed px-6 py-8 text-center transition-colors",
        isDragActive
          ? "border-[#4E63D2] bg-[#F6F8FF]"
          : "border-[#DCE2EA] bg-[#FAFBFD]",
      ].join(" ")}
    >
      <input {...getInputProps()} />
      <div className="flex size-10 items-center justify-center rounded-full bg-white text-[#4E63D2] shadow-[0_4px_14px_rgba(33,60,80,0.08)]">
        <UploadCloud className="size-5" />
      </div>
      <p className="mt-4 text-base font-semibold text-[#2F3743]">
        {isDragActive ? "Drop your file here" : "Click to upload or drag and drop"}
      </p>
      <p className="mt-1 text-sm text-[#8A95A1]">{helperText}</p>
    </div>
  );
}
