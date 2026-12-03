import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Label } from "./label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "./select";

const meta = {
  title: "Base/Select",
  component: Select,
  decorators: [(Story) => <div className="flex max-w-sm flex-col gap-2">{Story()}</div>],
} satisfies Meta<typeof Select>;

export default meta;
type Story = StoryObj<typeof meta>;

/** `items` tells the trigger which label to show for the chosen value. */
const WHO = [
  { value: "anyone", label: "Anyone" },
  { value: "mom", label: "Mom" },
  { value: "dad", label: "Dad" },
  { value: "ella", label: "Ella" },
];

export const Default: Story = {
  render: () => (
    <>
      <Label htmlFor="who">Who buys it</Label>
      <Select items={WHO} defaultValue="anyone">
        <SelectTrigger id="who" className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {WHO.map((w) => (
            <SelectItem key={w.value} value={w.value}>
              {w.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </>
  ),
};

export const Placeholder: Story = {
  render: () => (
    <>
      <Label htmlFor="shop">Shop</Label>
      <Select items={{ market: "Market", bakery: "Bakery" }}>
        <SelectTrigger id="shop" className="w-full">
          <SelectValue placeholder="Pick a shop" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="market">Market</SelectItem>
          <SelectItem value="bakery">Bakery</SelectItem>
        </SelectContent>
      </Select>
    </>
  ),
};

export const Small: Story = {
  render: () => (
    <>
      <Label htmlFor="sort">Sort</Label>
      <Select items={{ new: "Newest first", old: "Oldest first" }} defaultValue="new">
        <SelectTrigger id="sort" size="sm">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="new">Newest first</SelectItem>
          <SelectItem value="old">Oldest first</SelectItem>
        </SelectContent>
      </Select>
    </>
  ),
};

export const Disabled: Story = {
  render: () => (
    <>
      <Label htmlFor="who-off">Who buys it</Label>
      <Select items={WHO} defaultValue="dad" disabled>
        <SelectTrigger id="who-off" className="w-full">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {WHO.map((w) => (
            <SelectItem key={w.value} value={w.value}>
              {w.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </>
  ),
};
