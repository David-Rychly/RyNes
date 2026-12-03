import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Code, Coffee } from "lucide-react";
import { ToggleGroup, ToggleGroupItem } from "./toggle-group";

const meta = {
  title: "Base/Toggle group",
  component: ToggleGroup,
} satisfies Meta<typeof ToggleGroup>;

export default meta;
type Story = StoryObj<typeof meta>;

/** One choice out of a few, joined into a bar. Arrow keys move between them. */
export const Segmented: Story = {
  render: () => (
    <ToggleGroup aria-label="Importance" variant="outline" spacing={0} defaultValue={["medium"]}>
      <ToggleGroupItem value="low" className="text-muted-foreground aria-pressed:text-foreground">
        Low
      </ToggleGroupItem>
      <ToggleGroupItem
        value="medium"
        className="text-muted-foreground aria-pressed:text-foreground"
      >
        Medium
      </ToggleGroupItem>
      <ToggleGroupItem value="high" className="text-muted-foreground aria-pressed:text-foreground">
        High
      </ToggleGroupItem>
    </ToggleGroup>
  ),
};

/** Separate chips; the picked one is tinted in the scheme color. */
export const Chips: Story = {
  render: () => (
    <ToggleGroup
      aria-label="Status"
      variant="outline"
      defaultValue={["waiting"]}
      className="flex-wrap"
    >
      {["All", "Sent", "Waiting", "Offer"].map((label) => (
        <ToggleGroupItem
          key={label}
          value={label.toLowerCase()}
          className="aria-pressed:border-primary-strong aria-pressed:bg-primary-soft aria-pressed:text-primary-strong"
        >
          {label}
        </ToggleGroupItem>
      ))}
    </ToggleGroup>
  ),
};

export const WithIcons: Story = {
  render: () => (
    <ToggleGroup
      aria-label="How the answer is told"
      variant="outline"
      spacing={0}
      defaultValue={["technical"]}
    >
      <ToggleGroupItem value="technical">
        <Code data-icon="inline-start" />
        Technical
      </ToggleGroupItem>
      <ToggleGroupItem value="plain">
        <Coffee data-icon="inline-start" />
        Plain words
      </ToggleGroupItem>
    </ToggleGroup>
  ),
};

/** Several can be on at once. */
export const Multiple: Story = {
  render: () => (
    <ToggleGroup aria-label="Meals" variant="outline" multiple defaultValue={["lunch", "dinner"]}>
      <ToggleGroupItem value="breakfast">Breakfast</ToggleGroupItem>
      <ToggleGroupItem value="lunch">Lunch</ToggleGroupItem>
      <ToggleGroupItem value="dinner">Dinner</ToggleGroupItem>
    </ToggleGroup>
  ),
};

export const Disabled: Story = {
  render: () => (
    <ToggleGroup
      aria-label="Spacing"
      variant="outline"
      spacing={0}
      defaultValue={["auto"]}
      disabled
    >
      <ToggleGroupItem value="auto">Auto</ToggleGroupItem>
      <ToggleGroupItem value="roomy">Roomy</ToggleGroupItem>
      <ToggleGroupItem value="compact">Compact</ToggleGroupItem>
    </ToggleGroup>
  ),
};
