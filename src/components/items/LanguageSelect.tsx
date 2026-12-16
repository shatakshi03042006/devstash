"use client";

import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getLanguageOptions } from "@/lib/code-language";

interface LanguageSelectProps {
  value: string;
  onChange: (language: string) => void;
  id?: string;
}

// Posts the chosen language as the `language` form field. Shared by the new item
// dialog and the item editor so both highlight the code while typing.
export function LanguageSelect({ value, onChange, id = "language" }: LanguageSelectProps) {
  const options = getLanguageOptions(value);

  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>Language</Label>
      <Select
        name="language"
        value={value}
        items={options}
        onValueChange={(next) => next && onChange(next)}
      >
        <SelectTrigger id={id} className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map(({ value: optionValue, label }) => (
            <SelectItem key={optionValue} value={optionValue}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
