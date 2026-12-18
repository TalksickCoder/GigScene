"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Check,
  Pencil,
  Plus,
  Sparkles,
  Ticket,
  Trash2,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label } from "@/components/ui/input";
import { formatCurrency, getCurrencySymbol } from "@/engine";
import type {
  CurrencyCode,
  ExpenseCategory,
  ExpenseItem,
  PriceSource,
} from "@/types/trip";

export interface SubcategoryOption {
  value: string;
  label: string;
}

export interface ExpenseQuickPreset {
  id: string;
  label: string;
  subcategory: string;
  amount: number;
  isEssential: boolean;
}

interface ExpenseListPlannerProps {
  title: string;
  subtitle: string;
  category: ExpenseCategory;
  currency: CurrencyCode;
  participantCount: number;
  items: ExpenseItem[];
  subcategories: SubcategoryOption[];
  presets: ExpenseQuickPreset[];
  allowEssentialToggle?: boolean;
  allowAlreadyPaidToggle?: boolean;
  onAddItem: (item: ExpenseItem) => Promise<void>;
  onUpdateItem: (item: ExpenseItem) => Promise<void>;
  onDeleteItem: (id: string) => Promise<void>;
}

function createExpenseId(): string {
  return `exp-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

/** Shared reusable planner for Food, Tickets, and Miscellaneous expense items. */
export function ExpenseListPlanner({
  title,
  subtitle,
  category,
  currency,
  participantCount,
  items,
  subcategories,
  presets,
  allowEssentialToggle = true,
  allowAlreadyPaidToggle = true,
  onAddItem,
  onUpdateItem,
  onDeleteItem,
}: ExpenseListPlannerProps) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [subcategory, setSubcategory] = useState(
    subcategories[0]?.value ?? "other"
  );
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [isEssential, setIsEssential] = useState(true);
  const [alreadyPaid, setAlreadyPaid] = useState(false);
  const [priceSource, setPriceSource] = useState<PriceSource>("user_entered");
  const [error, setError] = useState<string | null>(null);

  const symbol = getCurrencySymbol(currency);
  const categoryItems = items.filter((item) => item.category === category);
  const categoryTotal = categoryItems.reduce(
    (sum, item) => sum + Math.max(0, item.estimatedAmount),
    0
  );

  const resetForm = () => {
    setShowForm(false);
    setEditingId(null);
    setSubcategory(subcategories[0]?.value ?? "other");
    setDescription("");
    setAmount("");
    setIsEssential(true);
    setAlreadyPaid(false);
    setPriceSource("user_entered");
    setError(null);
  };

  const openEdit = (item: ExpenseItem) => {
    setEditingId(item.id);
    setSubcategory(item.subcategory);
    setDescription(item.description);
    setAmount(String(item.estimatedAmount));
    setIsEssential(item.isEssential);
    setAlreadyPaid(item.alreadyPaid);
    setPriceSource(item.priceSource);
    setError(null);
    setShowForm(true);
  };

  const handleQuickAdd = async (preset: ExpenseQuickPreset) => {
    await onAddItem({
      id: createExpenseId(),
      category,
      subcategory: preset.subcategory,
      description: preset.label,
      estimatedAmount: preset.amount,
      isEssential: preset.isEssential,
      alreadyPaid: false,
      priceSource: "provider_estimate",
      splitType: participantCount > 1 ? "equal" : "individual",
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = Number(amount);
    if (!description.trim()) {
      setError("Please enter a short description.");
      return;
    }
    if (!Number.isFinite(numAmount) || numAmount < 0) {
      setError("Amount cannot be negative.");
      return;
    }

    const existing = editingId
      ? categoryItems.find((i) => i.id === editingId)
      : undefined;

    const nextItem: ExpenseItem = {
      id: editingId ?? createExpenseId(),
      category,
      subcategory,
      description: description.trim(),
      estimatedAmount: Math.round(numAmount),
      actualAmount: existing?.actualAmount,
      isEssential: allowEssentialToggle ? isEssential : true,
      alreadyPaid: allowAlreadyPaidToggle ? alreadyPaid : false,
      priceSource,
      splitType:
        existing?.splitType ??
        (participantCount > 1 ? "equal" : "individual"),
    };

    if (editingId) {
      await onUpdateItem(nextItem);
    } else {
      await onAddItem(nextItem);
    }
    resetForm();
  };

  const getSubcategoryLabel = (val: string) =>
    subcategories.find((s) => s.value === val)?.label ?? val;

  return (
    <Card>
      <CardHeader className="gap-3">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <CardTitle className="text-xl">{title}</CardTitle>
            <CardDescription>{subtitle}</CardDescription>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="text-[11px] text-[#9A9AA3]">Category Total</p>
              <p className="font-display tabular-nums text-xl font-bold text-[#C6FF3D]">
                {formatCurrency(categoryTotal, currency)}
              </p>
            </div>
            {!showForm && (
              <Button
                size="sm"
                onClick={() => {
                  resetForm();
                  setShowForm(true);
                }}
              >
                <Plus className="h-4 w-4" />
                Add
              </Button>
            )}
          </div>
        </div>

        {/* 1-Tap Quick-Add Presets */}
        {presets.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 border-t border-[#26262C] pt-3">
            <span className="mr-1 inline-flex items-center gap-1 text-xs text-[#9A9AA3]">
              <Sparkles className="h-3.5 w-3.5 text-[#C6FF3D]" />
              Quick add (est.):
            </span>
            {presets.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => handleQuickAdd(preset)}
                className="rounded-full border border-[#26262C] bg-[#0B0B0D] px-3 py-1 text-xs text-[#F4F4EF] transition-colors hover:border-[#C6FF3D] hover:text-[#C6FF3D] cursor-pointer"
              >
                + {preset.label} ({formatCurrency(preset.amount, currency)})
              </button>
            ))}
          </div>
        )}
      </CardHeader>

      <CardContent className="flex flex-col gap-4">
        {showForm && (
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-3 rounded-2xl border border-[#C6FF3D]/40 bg-[#0B0B0D] p-4"
          >
            <div className="flex items-center justify-between">
              <span className="font-display text-sm font-semibold">
                {editingId ? "Edit Item" : "Add New Item"}
              </span>
              <button
                type="button"
                onClick={resetForm}
                className="text-xs text-[#9A9AA3] hover:text-[#F4F4EF] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {error && <p className="text-xs text-[#FF6B5E]">{error}</p>}

            <div className="grid gap-3 sm:grid-cols-3">
              <div className="flex flex-col gap-1.5">
                <Label>Type</Label>
                <select
                  value={subcategory}
                  onChange={(e) => setSubcategory(e.target.value)}
                  className="h-11 rounded-xl border border-[#26262C] bg-[#151519] px-3 text-sm text-[#F4F4EF] focus-visible:border-[#C6FF3D] focus-visible:outline-none"
                >
                  {subcategories.map((sub) => (
                    <option key={sub.value} value={sub.value}>
                      {sub.label}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor={`desc-${category}`}>Description *</Label>
                <Input
                  id={`desc-${category}`}
                  placeholder="e.g., Venue snacks or Ticket"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor={`amt-${category}`}>Amount ({symbol}) *</Label>
                <Input
                  id={`amt-${category}`}
                  type="number"
                  min={0}
                  placeholder="0"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <div className="flex flex-wrap items-center gap-2">
                {allowEssentialToggle && (
                  <Button
                    type="button"
                    size="sm"
                    variant={isEssential ? "primary" : "secondary"}
                    onClick={() => setIsEssential((prev) => !prev)}
                  >
                    {isEssential ? "Essential" : "Optional"}
                  </Button>
                )}
                {allowAlreadyPaidToggle && (
                  <Button
                    type="button"
                    size="sm"
                    variant={alreadyPaid ? "primary" : "secondary"}
                    onClick={() => setAlreadyPaid((prev) => !prev)}
                  >
                    <Ticket className="h-3.5 w-3.5" />
                    {alreadyPaid ? "Already Paid" : "To Pay"}
                  </Button>
                )}
              </div>

              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="secondary"
                  onClick={resetForm}
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm">
                  <Check className="h-3.5 w-3.5" />
                  Save
                </Button>
              </div>
            </div>
          </form>
        )}

        {categoryItems.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[#26262C] bg-[#0B0B0D]/40 p-6 text-center text-xs text-[#9A9AA3]">
            No items added yet. Use the 1-tap quick-add pills above or click Add.
          </div>
        ) : (
          <AnimatePresence initial={false}>
            <div className="flex flex-col gap-2.5">
              {categoryItems.map((item) => (
                <motion.div
                  key={item.id}
                  layout="position"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#26262C] bg-[#0B0B0D]/80 px-4 py-3"
                >
                  <div className="flex flex-col gap-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-sm font-medium text-[#F4F4EF]">
                        {item.description}
                      </span>
                      <Badge variant="neutral">
                        {getSubcategoryLabel(item.subcategory)}
                      </Badge>
                      {allowEssentialToggle && (
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateItem({
                              ...item,
                              isEssential: !item.isEssential,
                            })
                          }
                          className="cursor-pointer"
                          title="Toggle Essential vs Optional"
                        >
                          <Badge
                            variant={item.isEssential ? "lime" : "neutral"}
                          >
                            {item.isEssential ? "Essential" : "Optional"}
                          </Badge>
                        </button>
                      )}
                      {allowAlreadyPaidToggle && item.alreadyPaid && (
                        <Badge variant="lime">Already Paid</Badge>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-display tabular-nums text-base font-bold text-[#F4F4EF]">
                      {formatCurrency(item.estimatedAmount, currency)}
                    </span>
                    {allowAlreadyPaidToggle && (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateItem({
                            ...item,
                            alreadyPaid: !item.alreadyPaid,
                          })
                        }
                        className="rounded-full border border-[#26262C] px-2.5 py-1 text-[11px] text-[#9A9AA3] hover:text-[#F4F4EF] cursor-pointer"
                      >
                        {item.alreadyPaid ? "Mark Unpaid" : "Mark Paid"}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      className="rounded-full p-1.5 text-[#9A9AA3] hover:text-[#C6FF3D] cursor-pointer"
                      aria-label={`Edit ${item.description}`}
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteItem(item.id)}
                      className="rounded-full p-1.5 text-[#9A9AA3] hover:text-[#FF6B5E] cursor-pointer"
                      aria-label={`Delete ${item.description}`}
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          </AnimatePresence>
        )}
      </CardContent>
    </Card>
  );
}
