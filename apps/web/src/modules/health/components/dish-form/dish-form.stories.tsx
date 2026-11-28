import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Dialog, DialogContent } from "@repo/ui/components/dialog";
import { toDishDraft } from "../../lib";
import { dishes, fail, succeed } from "../fixtures";
import { DishForm } from "./dish-form";
import { DishFormView } from "./dish-form-view";

const chilli = dishes.find((d) => d.id === "chilli")!;
const actions = { save: succeed, remove: succeed };

const meta = {
  title: "Health/Dish form",
  component: DishForm,
  decorators: [
    (Story) => (
      <Dialog open>
        <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-xl">
          {Story()}
        </DialogContent>
      </Dialog>
    ),
  ],
  args: { dish: null, slot: "lunch", actions, onDone: () => {} },
} satisfies Meta<typeof DishForm>;

export default meta;
type Story = StoryObj<typeof meta>;

export const New: Story = {};

export const EditCookAhead: Story = { args: { dish: chilli } };

export const ServerDown: Story = {
  name: "Error · server down",
  args: { dish: chilli, actions: { save: fail, remove: fail } },
};

const view = {
  draft: toDishDraft(chilli),
  onChange: () => {},
  isEditing: true,
  error: null,
  pending: false,
};

export const Invalid: Story = {
  render: () => (
    <DishFormView {...view} draft={{ ...view.draft, name: "" }} error="Give the dish a name." />
  ),
};

export const Saving: Story = { render: () => <DishFormView {...view} pending /> };

export const ConfirmingRemoval: Story = { render: () => <DishFormView {...view} confirmRemove /> };
