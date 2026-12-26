import React, { useState } from 'react';
import { FileText, Download, ExternalLink, Image as ImageIcon, ZoomIn, X } from 'lucide-react';
import type { Attachment } from '../../lib/types';

export const isImageAttachment = (att: Attachment): boolean => {
  if (att.type === 'image') return true;
  if (att.url?.startsWith('data:image/')) return true;
  return /\.(jpe?g|png|webp|gif|bmp)$/i.test(att.name || '') || /\.(jpe?g|png|webp|gif|bmp)(\?|$)/i.test(att.url || '');
};

export const isPdfAttachment = (att: Attachment): boolean => {
  return /\.pdf$/i.test(att.name || '') || /\.pdf(\?|$)/i.test(att.url || '');
};

export const getAttachmentDownloadUrl = (url: string): string => {
  if (!url || url.startsWith('data:')) return url;
  return url.includes('?') ? `${url}&dl=1` : `${url}?dl=1`;
};

interface EventAttachmentViewerProps {
  attachments?: Attachment[];
}

export const EventAttachmentViewer: React.FC<EventAttachmentViewerProps> = ({ attachments }) => {
  const [lightboxImage, setLightboxImage] = useState<Attachment | null>(null);

  if (!attachments || attachments.length === 0) return null;

  const images = attachments.filter(isImageAttachment);
  const files = attachments.filter((att) => !isImageAttachment(att));

  return (
    <div className="mt-3 pt-3 border-t border-slate-100 space-y-3">
      {/* 포스터 / 이미지 미리보기 */}
      {images.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
            <ImageIcon className="w-3.5 h-3.5 text-blue-600" />
            <span>포스터 · 이미지 ({images.length})</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {images.map((img, idx) => (
              <div
                key={`${img.url}-${idx}`}
                className="group relative rounded-xl overflow-hidden border border-slate-200 bg-slate-50"
              >
                <button
                  type="button"
                  onClick={() => setLightboxImage(img)}
                  className="block w-full text-left cursor-pointer focus:outline-none focus:ring-2 focus:ring-blue-500"
                  title={`${img.name} 크게 보기`}
                >
                  <div className="relative bg-slate-100 flex items-center justify-center max-h-64 overflow-hidden">
                    <img
                      src={img.url}
                      alt={img.name}
                      loading="lazy"
                      className="w-full max-h-64 object-contain transition-transform duration-200 group-hover:scale-[1.02]"
                    />
                    <div className="absolute inset-0 bg-slate-900/0 group-hover:bg-slate-900/20 transition-colors flex items-center justify-center">
                      <span className="opacity-0 group-hover:opacity-100 transition-opacity inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-900/80 text-white text-xs font-semibold shadow-sm">
                        <ZoomIn className="w-3.5 h-3.5" />
                        크게 보기
                      </span>
                    </div>
                  </div>
                </button>
                <div className="px-2.5 py-1.5 bg-white border-t border-slate-100 flex items-center justify-between gap-2">
                  <span className="text-xs font-medium text-slate-700 truncate">{img.name}</span>
                  <a
                    href={getAttachmentDownloadUrl(img.url)}
                    download={img.name}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-blue-600 hover:text-blue-700 shrink-0"
                    title="이미지 다운로드"
                  >
                    <Download className="w-3.5 h-3.5" />
                    저장
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 행사기획(안) 및 첨부 문서 */}
      {files.length > 0 && (
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
            <FileText className="w-3.5 h-3.5 text-indigo-600" />
            <span>첨부 문서 · 행사기획(안) ({files.length})</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {files.map((file, idx) => {
              const isPdf = isPdfAttachment(file);
              return (
                <div
                  key={`${file.url}-${idx}`}
                  className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs max-w-full"
                >
                  <FileText className="w-4 h-4 text-indigo-600 shrink-0" />
                  <div className="min-w-0">
                    <span className="font-semibold text-slate-800 truncate block max-w-[200px] sm:max-w-[280px]">
                      {file.name}
                    </span>
                    {file.size && <span className="text-[11px] text-slate-400">{file.size}</span>}
                  </div>
                  <div className="flex items-center gap-1 pl-1 border-l border-slate-200 shrink-0">
                    {isPdf && (
                      <a
                        href={file.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-white hover:bg-indigo-50 text-indigo-700 border border-indigo-200 font-bold transition-colors"
                        title="새 창에서 PDF 보기"
                      >
                        <ExternalLink className="w-3 h-3" />
                        보기
                      </a>
                    )}
                    <a
                      href={getAttachmentDownloadUrl(file.url)}
                      download={file.name}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold transition-colors"
                      title="파일 다운로드"
                    >
                      <Download className="w-3 h-3" />
                      다운로드
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 포스터 확대 보기 라이트박스 */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="relative max-w-4xl w-full max-h-[92vh] bg-white rounded-2xl overflow-hidden shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-100 bg-white">
              <div className="flex items-center gap-2 min-w-0">
                <ImageIcon className="w-4 h-4 text-blue-600 shrink-0" />
                <span className="text-sm font-bold text-slate-900 truncate">{lightboxImage.name}</span>
                {lightboxImage.size && (
                  <span className="text-xs text-slate-400 shrink-0">({lightboxImage.size})</span>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={lightboxImage.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  원본
                </a>
                <a
                  href={getAttachmentDownloadUrl(lightboxImage.url)}
                  download={lightboxImage.name}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  다운로드
                </a>
                <button
                  type="button"
                  onClick={() => setLightboxImage(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                  aria-label="닫기"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="flex-1 overflow-auto bg-slate-950 flex items-center justify-center p-2 sm:p-4">
              <img
                src={lightboxImage.url}
                alt={lightboxImage.name}
                className="max-w-full max-h-[78vh] object-contain rounded"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
