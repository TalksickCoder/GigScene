import {
  Bus,
  Car,
  Footprints,
  Navigation,
  Train,
  TrainFront,
  TramFront,
  type LucideIcon,
} from "lucide-react";
import type { PriceSource, TransportMode } from "@/types/trip";

export interface TransportModeInfo {
  value: TransportMode;
  label: string;
  icon: LucideIcon;
}

export const TRANSPORT_MODES: TransportModeInfo[] = [
  { value: "auto", label: "Auto / Bike Taxi", icon: Navigation },
  { value: "taxi", label: "Cab / Taxi", icon: Car },
  { value: "bus", label: "City Bus", icon: Bus },
  { value: "local_train", label: "Local Train", icon: TrainFront },
  { value: "metro", label: "Metro", icon: TramFront },
  { value: "intercity_train", label: "Intercity Train", icon: Train },
  { value: "intercity_bus", label: "Intercity Bus", icon: Bus },
  { value: "personal_vehicle", label: "Personal Vehicle", icon: Car },
  { value: "walking", label: "Walking", icon: Footprints },
  { value: "other", label: "Other", icon: Navigation },
];

export function getTransportModeInfo(mode: TransportMode): TransportModeInfo {
  return (
    TRANSPORT_MODES.find((m) => m.value === mode) ??
    TRANSPORT_MODES[TRANSPORT_MODES.length - 1]
  );
}

export const PRICE_SOURCE_LABELS: Record<PriceSource, string> = {
  verified_price: "Verified price",
  provider_estimate: "Typical estimate",
  user_entered: "User entered",
  calculated_allowance: "Calculated",
};
