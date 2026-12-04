import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxList,
} from "./combobox";
import { Label } from "./label";

const meta = {
  title: "Base/Combobox",
  component: Combobox,
  decorators: [(Story) => <div className="flex max-w-sm flex-col gap-2">{Story()}</div>],
} satisfies Meta<typeof Combobox>;

export default meta;
type Story = StoryObj<typeof meta>;

type Item = { value: string; label: string };

/** `{ value, label }` items: the input shows the label and searching matches it. */
const DINNERS: Item[] = [
  { value: "goulash", label: "Goulash with dumplings" },
  { value: "svickova", label: "Svíčková" },
  { value: "schnitzel", label: "Schnitzel and potato salad" },
  { value: "risotto", label: "Mushroom risotto" },
  { value: "pancakes", label: "Pancakes with jam" },
];

const Picker = ({ defaultValue, disabled }: { defaultValue?: Item; disabled?: boolean }) => (
  <>
    <Label htmlFor="dinner">Sunday dinner</Label>
    <Combobox<Item> items={DINNERS} defaultValue={defaultValue ?? null} disabled={disabled}>
      <ComboboxInput id="dinner" placeholder="Search dinners" showClear disabled={disabled} />
      <ComboboxContent>
        <ComboboxEmpty>No dinner matches.</ComboboxEmpty>
        <ComboboxList>
          {(item: Item) => (
            <ComboboxItem key={item.value} value={item}>
              {item.label}
            </ComboboxItem>
          )}
        </ComboboxList>
      </ComboboxContent>
    </Combobox>
  </>
);

export const Default: Story = { render: () => <Picker /> };

export const Picked: Story = { render: () => <Picker defaultValue={DINNERS[1]} /> };

export const Disabled: Story = { render: () => <Picker defaultValue={DINNERS[0]} disabled /> };
