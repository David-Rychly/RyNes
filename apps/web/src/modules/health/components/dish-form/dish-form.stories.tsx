import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { expect, userEvent, within } from "storybook/test";
import { Dialog, DialogContent } from "@repo/ui/components/dialog";
import type { ActionResult } from "../../lib";
import { dishes, fail, succeed } from "../fixtures";
import { DishForm } from "./dish-form";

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
  play: async () => {
    await userEvent.click(body().getByRole("button", { name: "Save dish" }));
    await expect(await body().findByRole("alert")).toBeVisible();
  },
};

const body = () => within(document.body);
const never = () => new Promise<ActionResult>(() => {});

export const Invalid: Story = {
  name: "Invalid · no name, calories or meal",
  play: async () => {
    await userEvent.click(body().getByLabelText("Lunch"));
    await userEvent.click(body().getByRole("button", { name: "Add dish" }));
    await expect(await body().findByText("Give the dish a name.")).toBeVisible();
    await expect(body().getByText("Calories are between 50 and 2000.")).toBeVisible();
    await expect(body().getByText("Pick at least one meal.")).toBeVisible();
  },
};

export const Saving: Story = {
  args: { dish: chilli, actions: { save: never, remove: never } },
  play: async () => {
    await userEvent.click(body().getByRole("button", { name: "Save dish" }));
    await expect(await body().findByRole("button", { name: "Saving…" })).toBeDisabled();
  },
};

export const ConfirmingRemoval: Story = {
  args: { dish: chilli },
  play: async () => {
    await userEvent.click(body().getByRole("button", { name: "Remove" }));
    await expect(await body().findByRole("button", { name: "Yes, remove it" })).toBeVisible();
  },
};
