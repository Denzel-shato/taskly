"use client";

import { motion } from "framer-motion";
import { FileText, FileSpreadsheet, Image as ImageIcon, File, FolderOpen } from "lucide-react";
import type { DocumentItem, DocumentKind } from "./types/dashboard";
import EmptyState from "./EmptyState";

interface DocumentsCardProps {
  documents: DocumentItem[];
}

const kindIcon: Record<DocumentKind, typeof FileText> = {
  pdf: FileText,
  doc: File,
  sheet: FileSpreadsheet,
  image: ImageIcon,
};

const kindColor: Record<DocumentKind, string> = {
  pdf: "text-rose-300 bg-rose-400/10",
  doc: "text-blue-300 bg-blue-400/10",
  sheet: "text-emerald-300 bg-emerald-400/10",
  image: "text-amber-300 bg-amber-400/10",
};

export default function DocumentsCard({ documents }: DocumentsCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 shadow-xl shadow-black/20 backdrop-blur-xl"
    >
      <h3 className="text-[14.5px] font-semibold text-white">Latest Documents</h3>

      {documents.length === 0 ? (
        <EmptyState
          icon={FolderOpen}
          title="No documents"
          description="Files shared with clients will appear here."
        />
      ) : (
        <div className="mt-4 max-h-[220px] space-y-1 overflow-y-auto pr-1">
          {documents.map((doc) => {
            const Icon = kindIcon[doc.kind];
            return (
              <div
                key={doc.id}
                className="flex items-center gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-white/[0.03]"
              >
                <div
                  className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${kindColor[doc.kind]}`}
                >
                  <Icon className="h-[16px] w-[16px]" strokeWidth={1.9} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[13px] font-medium text-gray-200">
                    {doc.name}
                  </p>
                  <p className="text-[11.5px] text-gray-500">
                    {doc.size} · {doc.updatedAt}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </motion.div>
  );
}
