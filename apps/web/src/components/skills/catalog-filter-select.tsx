"use client";

import * as Select from "@radix-ui/react-select";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import { useId } from "react";

interface CatalogFilterSelectProps {
  readonly label: string;
  readonly allLabel: string;
  readonly value: string;
  readonly options: readonly { readonly value: string; readonly label: string }[];
  readonly onValueChange: (value: string) => void;
}

// Radix reserves an empty item value for its placeholder. Keep the archive's
// URL/filter representation unchanged and encode only at this component boundary.
const ALL = "all";
const itemValue = (value: string) => `item:${value}`;

export function CatalogFilterSelect({
  label,
  allLabel,
  value,
  options,
  onValueChange,
}: CatalogFilterSelectProps) {
  const id = useId();
  const currentOption = options.find((option) => option.value === value);
  // Keep an unknown URL filter visible and clearable, rather than silently
  // displaying "All" while the archive is filtered to zero results.
  const choices = value && !currentOption ? [{ value, label: value }, ...options] : options;

  return (
    <div className="catalog-filter">
      <label id={`${id}-label`} htmlFor={id}>{label}</label>
      <Select.Root
        value={value ? itemValue(value) : ALL}
        onValueChange={(nextValue) => onValueChange(nextValue === ALL ? "" : nextValue.slice(5))}
      >
        <Select.Trigger id={id} className="catalog-filter__trigger" aria-labelledby={`${id}-label`}>
          <Select.Value />
          <Select.Icon className="catalog-filter__chevron">
            <ChevronDown aria-hidden="true" size={16} />
          </Select.Icon>
        </Select.Trigger>
        <Select.Portal>
          <Select.Content
            className="catalog-filter__menu"
            position="popper"
            side="bottom"
            align="start"
            sideOffset={8}
            collisionPadding={12}
          >
            <Select.ScrollUpButton className="catalog-filter__scroll"><ChevronUp size={16} aria-hidden="true" /></Select.ScrollUpButton>
            <Select.Viewport className="catalog-filter__viewport">
              {[{ value: ALL, label: allLabel }, ...choices.map((option) => ({
                value: itemValue(option.value), label: option.label,
              }))].map((option) => (
                <Select.Item key={option.value} value={option.value} className="catalog-filter__option">
                  <Select.ItemText>{option.label}</Select.ItemText>
                  <Select.ItemIndicator className="catalog-filter__indicator"><Check size={16} aria-hidden="true" /></Select.ItemIndicator>
                </Select.Item>
              ))}
            </Select.Viewport>
            <Select.ScrollDownButton className="catalog-filter__scroll"><ChevronDown size={16} aria-hidden="true" /></Select.ScrollDownButton>
          </Select.Content>
        </Select.Portal>
      </Select.Root>
    </div>
  );
}
