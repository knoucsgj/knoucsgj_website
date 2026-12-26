import React, { useRef, useState } from 'react';
import { UploadCloud, FileText, Image as ImageIcon, X, Loader2 } from 'lucide-react';
import type { Attachment } from '../../lib/types';
import { api } from '../../services/api';
import { optimizeImageFile } from '../../lib/imageOptimizer';
import { showAlert } from '../ui/GlobalDialog';

interface EventAttachmentUploaderProps {
  attachments: Attachment[];
  onChange: (next: Attachment[]) => void;
  compact?: boolean;
}

export const EventAttachmentUploader: React.FC<EventAttachmentUploaderProps> = ({
  attachments,
  onChange,
  compact = false,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadingCount, setUploadingCount] = useState(0);

  const handleFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    const remainingSlots = Math.max(0, 20 - attachments.length);
    if (remainingSlots === 0) {
      await showAlert('첨부파일은 최대 20개까지 등록할 수 있습니다.');
      return;
    }

    const targets = files.slice(0, remainingSlots);
    setUploadingCount(targets.length);

    const uploaded: Attachment[] = [];
    const errors: string[] = [];

    for (const rawFile of targets) {
      try {
        const isImg = rawFile.type.startsWith('image/') || /\.(jpe?g|png|webp|gif|bmp)$/i.test(rawFile.name);
        const fileToUpload = isImg ? await optimizeImageFile(rawFile, { maxDimension: 1920, quality: 0.85 }) : rawFile;
        const res = await api.uploadFile(fileToUpload, 'events');
        uploaded.push({
          name: rawFile.name,
          url: res.url,
          size: res.fileSize,
          type: isImg ? 'image' : 'file',
        });
      } catch (err: any) {
        errors.push(`${rawFile.name}: ${err?.message || '업로드 실패'}`);
      } finally {
        setUploadingCount((c) => Math.max(0, c - 1));
      }
    }

    if (uploaded.length > 0) {
      onChange([...attachments, ...uploaded]);
    }
    if (errors.length > 0) {
      await showAlert(`일부 파일 업로드에 실패했습니다.\n\n${errors.join('\n')}`);
    }
  };

  const handleInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      await handleFiles(e.target.files);
      e.target.value = '';
    }
  };

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      await handleFiles(e.dataTransfer.files);
    }
  };

  const handleRemove = (index: number) => {
    onChange(attachments.filter((_, idx) => idx !== index));
  };

  return (
    <div className="space-y-2.5">
      <label className={`block font-bold text-slate-700 ${compact ? 'text-xs' : 'text-sm'}`}>
        포스터 · 행사기획(안) 첨부 <span className="font-normal text-slate-400 text-xs">(선택, 여러 파일 가능)</span>
      </label>

      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => uploadingCount === 0 && inputRef.current?.click()}
        className={`rounded-2xl border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center text-center ${
          compact ? 'px-3 py-4' : 'px-4 py-5'
        } ${
          isDragging
            ? 'border-blue-500 bg-blue-50/80 text-blue-700'
            : 'border-slate-200 hover:border-blue-400 hover:bg-slate-50/80 text-slate-600'
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          multiple
          onChange={handleInputChange}
          className="hidden"
          accept="image/*,.pdf,.hwp,.hwpx,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.txt,.zip"
        />
        {uploadingCount > 0 ? (
          <div className="flex items-center gap-2 text-blue-600 font-semibold text-xs sm:text-sm">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>파일 업로드 중... ({uploadingCount}개 남음)</span>
          </div>
        ) : (
          <>
            <UploadCloud className={`${compact ? 'w-6 h-6' : 'w-7 h-7'} text-blue-500 mb-1.5`} />
            <p className={`${compact ? 'text-xs' : 'text-sm'} font-semibold text-slate-700`}>
              클릭하거나 파일을 이곳으로 드래그하세요
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              포스터 이미지(JPG, PNG, WebP) 및 행사기획(안) 문서(PDF, HWP, DOCX, PPTX 등)
            </p>
          </>
        )}
      </div>

      {attachments.length > 0 && (
        <div className="space-y-2">
          {attachments.map((att, idx) => {
            const isImg =
              att.type === 'image' ||
              att.url?.startsWith('data:image/') ||
              /\.(jpe?g|png|webp|gif|bmp)$/i.test(att.name || '');
            return (
              <div
                key={`${att.url}-${idx}`}
                className="flex items-center justify-between gap-2.5 p-2 rounded-xl bg-slate-50 border border-slate-200"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {isImg ? (
                    <img
                      src={att.url}
                      alt={att.name}
                      className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0 bg-white"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-lg bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0 text-blue-600">
                      <FileText className="w-5 h-5" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      {isImg && <ImageIcon className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                      <p className="text-xs font-semibold text-slate-800 truncate">{att.name}</p>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      {isImg ? '포스터/이미지' : '첨부 문서'}
                      {att.size ? ` · ${att.size}` : ''}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleRemove(idx)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors shrink-0 cursor-pointer"
                  aria-label={`${att.name} 제거`}
                  title="첨부파일 제거"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
