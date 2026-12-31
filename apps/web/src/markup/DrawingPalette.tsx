import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@repo/core-ui";
import { Check, ChevronDown } from "lucide-react";

const palette = [
  ["Black", "#000000"],
  ["Gray", "#64748b"],
  ["Red", "#b91c1c"],
  ["Orange", "#ea580c"],
  ["Green", "#047857"],
  ["Blue", "#1d4ed8"],
  ["Purple", "#7e22ce"],
  ["Pink", "#db2777"],
] as const;

const Swatch = ({ color }: { color: string }) => (
  <span
    aria-hidden="true"
    className="size-4 shrink-0 rounded-full ring-1 ring-foreground/25"
    style={{ backgroundColor: color }}
  />
);

export const DrawingPalette = ({
  color,
  disabled,
  onColor,
}: {
  color: string;
  disabled: boolean;
  onColor: (color: string) => void;
}) => {
  const label = palette.find(([, value]) => value === color)?.[0] ?? color;
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          size="sm"
          variant="outline"
          disabled={disabled}
          aria-label={`Ink and shape color: ${label}`}
        >
          <Swatch color={color} />
          {label}
          <ChevronDown aria-hidden="true" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        aria-label="Drawing palette"
        className="grid grid-cols-2 gap-1"
      >
        {palette.map(([name, value]) => (
          <DropdownMenuItem
            key={value}
            aria-current={value === color}
            onSelect={() => onColor(value)}
            className="min-w-28 aria-current:bg-accent"
          >
            <Swatch color={value} />
            {name}
            {value === color && <Check aria-hidden="true" className="ml-auto size-4" />}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
