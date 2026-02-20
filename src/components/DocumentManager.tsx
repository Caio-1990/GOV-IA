"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Download, Upload, FileText, Trash2 } from "lucide-react";

export type UploadedDocument = {
  id: string;
  name: string;
  size: number;
  type: string;
  content: string;
};

interface DocumentManagerProps {
  assistantName?: string | null;
  userName?: string | null;
  uploadedFiles: UploadedDocument[];
  onUploadFiles: (files: UploadedDocument[]) => void;
  onRemoveFile: (fileId: string) => void;
  onDownloadDocument: () => void;
  disabledDownload?: boolean;
  className?: string;
}

const readFileAsDataUrl = (file: File): Promise<UploadedDocument> =>
  new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      resolve({
        id: crypto.randomUUID(),
        name: file.name,
        size: file.size,
        type: file.type || "application/octet-stream",
        content: typeof reader.result === "string" ? reader.result : "",
      });
    };
    reader.readAsDataURL(file);
  });

const DocumentManager = ({
  assistantName,
  userName,
  uploadedFiles,
  onUploadFiles,
  onRemoveFile,
  onDownloadDocument,
  disabledDownload,
  className,
}: DocumentManagerProps) => {
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  const triggerFileDialog = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = React.useCallback(
    async (event: React.ChangeEvent<HTMLInputElement>) => {
      const files = event.target.files;
      if (!files?.length) {
        return;
      }

      const processed = await Promise.all(
        Array.from(files).map((file) => readFileAsDataUrl(file)),
      );

      onUploadFiles(processed);
      event.target.value = "";
    },
    [onUploadFiles],
  );

  return (
    <div
      className={cn(
        "w-full rounded-3xl border border-[#2D6A4F]/40 bg-[#050A14]/80 p-5 shadow-[0_20px_45px_rgba(5,10,20,0.65)]",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.5em] text-[#F8F9FA]/60">
            Documentos
          </p>
          <h3 className="mt-1 text-lg font-bold text-[#F8F9FA]">
            {assistantName ? `${assistantName} pode ler seus arquivos` : "Envie arquivos para o assistente"}
          </h3>
          <p className="text-xs text-[#F8F9FA]/60">
            {userName
              ? `${userName} mantém os uploads sincronizados com a conversa.`
              : "Selecione um assistente para ativar os uploads."}
          </p>
        </div>
        <Button
          onClick={onDownloadDocument}
          disabled={disabledDownload}
          className="flex items-center gap-2 rounded-full border border-[#2D6A4F]/60 bg-[#1B4332]/70 px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-[#F8F9FA] transition hover:border-[#D4A017]/80 hover:bg-[#1B4332]/90"
        >
          <Download className="h-4 w-4" />
          Baixar documento
        </Button>
      </div>

      <div className="mt-4 flex flex-col gap-3">
        <div
          onClick={triggerFileDialog}
          role="button"
          tabIndex={0}
          className="flex cursor-pointer items-center justify-between rounded-2xl border border-dashed border-[#2D6A4F]/50 bg-[#0A1221]/80 px-4 py-3 transition hover:border-[#D4A017]"
        >
          <div className="flex items-center gap-3">
            <Upload className="h-5 w-5 text-[#D4A017]" />
            <div>
              <p className="text-sm font-semibold text-[#F8F9FA]">Enviar arquivos</p>
              <p className="text-[11px] text-[#F8F9FA]/50">
                A IA recebe o conteúdo completo dos arquivos enviados.
              </p>
            </div>
          </div>
          <p className="text-[11px] text-[#F8F9FA]/60">Max 20 MB por upload</p>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          className="hidden"
          onChange={handleFileChange}
        />

        <div className="space-y-3">
          {uploadedFiles.length === 0 ? (
            <p className="text-[11px] text-[#F8F9FA]/60">
              Nenhum arquivo enviado ainda.
            </p>
          ) : (
            uploadedFiles.map((file) => (
              <div
                key={file.id}
                className="flex items-center justify-between rounded-2xl border border-[#2D6A4F]/40 bg-[#0F1625]/70 px-4 py-3"
              >
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-[#D4A017]" />
                  <div>
                    <p className="text-sm font-semibold text-[#F8F9FA]">{file.name}</p>
                    <p className="text-[11px] text-[#F8F9FA]/50">
                      {(file.size / 1024).toFixed(2)} KB · {file.type || "formato desconhecido"}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => onRemoveFile(file.id)}
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1B4332]/60 text-[#F8F9FA]/70 transition hover:bg-[#D4A017]/20 hover:text-[#D4A017]"
                  aria-label={`Remover ${file.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default DocumentManager;