"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  ArrowUp,
  Clock,
  Copy,
  GitBranchPlus,
  MoreHorizontal,
  Pencil,
  Trash2,
} from "lucide-react";
import { formatCurrency } from "@/engine";
import type { CurrencyCode, Segment } from "@/types/trip";
import {
  getTransportModeInfo,
  PRICE_SOURCE_LABELS,
} from "./transport-meta";

interface JourneyTimelineProps {
  segments: Segment[];
  currency: CurrencyCode;
  onEdit: (segment: Segment) => void;
  onDelete: (id: string) => void;
  onMove: (index: number, delta: -1 | 1) => void;
  onDuplicate: (segment: Segment) => void;
  onAddTransferAfter: (segment: Segment) => void;
}

/** Clean, low-clutter animated door-to-door timeline for journey legs. */
export function JourneyTimeline({
  segments,
  currency,
  onEdit,
  onDelete,
  onMove,
  onDuplicate,
  onAddTransferAfter,
}: JourneyTimelineProps) {
  const [expandedMenuId, setExpandedMenuId] = useState<string | null>(null);

  if (segments.length === 0) {
    return null;
  }

  return (
    <div className="relative pl-6 sm:pl-8">
      {/* Animated vertical timeline rail */}
      <motion.div
        initial={{ scaleY: 0 }}
        animate={{ scaleY: 1 }}
        transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        style={{ originY: 0 }}
        className="absolute top-3 bottom-3 left-2.5 w-0.5 bg-[#26262C] sm:left-3.5"
      />

      <AnimatePresence initial={false}>
        {segments.map((seg, index) => {
          const modeInfo = getTransportModeInfo(seg.mode);
          const ModeIcon = modeInfo.icon;
          const menuOpen = expandedMenuId === seg.id;

          return (
            <motion.div
              key={seg.id}
              layout="position"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, x: -16 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="relative mb-3.5 last:mb-0"
            >
              {/* Timeline node */}
              <span className="absolute top-5 -left-6 flex h-5 w-5 items-center justify-center rounded-full border border-[#C6FF3D] bg-[#0B0B0D] text-[10px] font-bold text-[#C6FF3D] sm:-left-8">
                {index + 1}
              </span>

              <div className="rounded-[20px] border border-white/[0.08] bg-[#151519]/75 p-4 backdrop-blur-md transition-colors hover:border-white/[0.16]">
                <div className="flex flex-col justify-between gap-2.5 sm:flex-row sm:items-start">
                  <div className="flex flex-col gap-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#9A9AA3]">
                      <span className="inline-flex items-center gap-1.5 font-medium text-[#C6FF3D]">
                        <ModeIcon className="h-3.5 w-3.5" />
                        {modeInfo.label}
                      </span>
                      <span>· {seg.durationMins}m</span>
                      {seg.waitingMins > 0 && (
                        <span className="inline-flex items-center gap-1">
                          · <Clock className="h-3 w-3" /> {seg.waitingMins}m wait
                        </span>
                      )}
                      <span>· {PRICE_SOURCE_LABELS[seg.priceSource]}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 text-sm font-semibold text-[#F4F4EF] sm:text-base">
                      <span>{seg.from}</span>
                      <ArrowRight className="h-4 w-4 text-[#C6FF3D]" />
                      <span>{seg.to}</span>
                    </div>

                    {(seg.departureTime || seg.arrivalTime || seg.notes) && (
                      <p className="text-xs text-[#9A9AA3]">
                        {(seg.departureTime || seg.arrivalTime) &&
                          `${seg.departureTime || "--:--"} → ${seg.arrivalTime || "--:--"}`}
                        {(seg.departureTime || seg.arrivalTime) && seg.notes
                          ? " · "
                          : ""}
                        {seg.notes}
                      </p>
                    )}
                  </div>

                  <div className="text-left sm:text-right">
                    <p className="font-display tabular-nums text-xl font-bold text-[#C6FF3D]">
                      {formatCurrency(seg.estimatedFare, currency)}
                    </p>
                    {seg.actualFare !== undefined && (
                      <p className="text-[11px] text-[#9A9AA3]">
                        Actual: {formatCurrency(seg.actualFare, currency)}
                      </p>
                    )}
                  </div>
                </div>

                {/* Clean Segment Action Bar */}
                <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-white/[0.06] pt-2.5">
                  <button
                    type="button"
                    onClick={() => onEdit(seg)}
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs text-[#F4F4EF] hover:bg-white/[0.06] hover:text-[#C6FF3D] cursor-pointer"
                  >
                    <Pencil className="h-3 w-3" />
                    Edit
                  </button>
                  <button
                    type="button"
                    disabled={index === 0}
                    onClick={() => onMove(index, -1)}
                    className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs text-[#9A9AA3] hover:bg-white/[0.06] hover:text-[#F4F4EF] disabled:opacity-30 cursor-pointer"
                    aria-label="Move up"
                  >
                    <ArrowUp className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    disabled={index === segments.length - 1}
                    onClick={() => onMove(index, 1)}
                    className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs text-[#9A9AA3] hover:bg-white/[0.06] hover:text-[#F4F4EF] disabled:opacity-30 cursor-pointer"
                    aria-label="Move down"
                  >
                    <ArrowDown className="h-3 w-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedMenuId(menuOpen ? null : seg.id)
                    }
                    className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs text-[#9A9AA3] hover:bg-white/[0.06] hover:text-[#F4F4EF] cursor-pointer"
                    aria-label="More leg actions"
                  >
                    <MoreHorizontal className="h-3.5 w-3.5" />
                    More
                  </button>

                  {menuOpen && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setExpandedMenuId(null);
                          onDuplicate(seg);
                        }}
                        className="inline-flex items-center gap-1 rounded-full bg-white/[0.06] px-2.5 py-1 text-xs text-[#F4F4EF] hover:text-[#C6FF3D] cursor-pointer"
                      >
                        <Copy className="h-3 w-3" />
                        Duplicate
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setExpandedMenuId(null);
                          onAddTransferAfter(seg);
                        }}
                        className="inline-flex items-center gap-1 rounded-full bg-white/[0.06] px-2.5 py-1 text-xs text-[#C6FF3D] cursor-pointer"
                      >
                        <GitBranchPlus className="h-3 w-3" />
                        Add Transfer
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    onClick={() => onDelete(seg.id)}
                    className="ml-auto inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs text-[#FF6B5E] hover:bg-[#FF6B5E]/15 cursor-pointer"
                  >
                    <Trash2 className="h-3 w-3" />
                    Delete
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}
