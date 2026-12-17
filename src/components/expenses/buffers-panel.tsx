"use client";

import { ShieldAlert, Sparkles } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatCurrency, getCurrencySymbol } from "@/engine";
import type { CurrencyCode } from "@/types/trip";

interface BuffersPanelProps {
  currency: CurrencyCode;
  impulseBuffer: number;
  emergencyReserve: number;
  onChangeImpulse: (amount: number) => Promise<void>;
  onChangeEmergency: (amount: number) => Promise<void>;
}

const IMPULSE_PRESETS = [0, 200, 300, 500, 1000];
const EMERGENCY_PRESETS = [200, 400, 500, 1000];

/** Non-shaming Impulse Spending Buffer + Protected Emergency Reserve controls. */
export function BuffersPanel({
  currency,
  impulseBuffer,
  emergencyReserve,
  onChangeImpulse,
  onChangeEmergency,
}: BuffersPanelProps) {
  const symbol = getCurrencySymbol(currency);

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <Badge variant="lime">
              <Sparkles className="h-3.5 w-3.5" />
              Guilt-Free Buffer
            </Badge>
            <span className="font-display tabular-nums text-lg font-bold text-[#C6FF3D]">
              {formatCurrency(impulseBuffer, currency)}
            </span>
          </div>
          <CardTitle className="text-lg">Impulse Spending Buffer</CardTitle>
          <CardDescription>
            Zero judgment — set aside cash for spontaneous snacks, posters, or
            an extra round with friends.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-1.5">
            {IMPULSE_PRESETS.map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => onChangeImpulse(amt)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  impulseBuffer === amt
                    ? "border-[#C6FF3D] bg-[#C6FF3D] text-[#0B0B0D]"
                    : "border-[#26262C] bg-[#0B0B0D] text-[#9A9AA3] hover:text-[#F4F4EF]"
                }`}
              >
                {formatCurrency(amt, currency)}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#9A9AA3]">Custom ({symbol}):</span>
            <Input
              type="number"
              min={0}
              step={50}
              value={impulseBuffer}
              onChange={(e) =>
                onChangeImpulse(Math.max(0, Number(e.target.value) || 0))
              }
              className="max-w-[140px]"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-2">
            <Badge variant="neutral">
              <ShieldAlert className="h-3.5 w-3.5 text-[#C6FF3D]" />
              Safety Reserve
            </Badge>
            <span className="font-display tabular-nums text-lg font-bold text-[#F4F4EF]">
              {formatCurrency(emergencyReserve, currency)}
            </span>
          </div>
          <CardTitle className="text-lg">Emergency Reserve</CardTitle>
          <CardDescription>
            Protected backup for sudden cab surges, missed trains, or late-night
            safe rides home.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-1.5">
            {EMERGENCY_PRESETS.map((amt) => (
              <button
                key={amt}
                type="button"
                onClick={() => onChangeEmergency(amt)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  emergencyReserve === amt
                    ? "border-[#C6FF3D] bg-[#C6FF3D] text-[#0B0B0D]"
                    : "border-[#26262C] bg-[#0B0B0D] text-[#9A9AA3] hover:text-[#F4F4EF]"
                }`}
              >
                {formatCurrency(amt, currency)}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#9A9AA3]">Custom ({symbol}):</span>
            <Input
              type="number"
              min={0}
              step={50}
              value={emergencyReserve}
              onChange={(e) =>
                onChangeEmergency(Math.max(0, Number(e.target.value) || 0))
              }
              className="max-w-[140px]"
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
