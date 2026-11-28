import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Input } from "@repo/ui/components/input";
import { ErrorLine, Field } from "./field";
import { Segmented } from "./segmented";

const meta = {
  title: "App/Form parts",
  parameters: { layout: "padded" },
  decorators: [(Story) => <div className="flex max-w-sm flex-col gap-5">{Story()}</div>],
} satisfies Meta;

export default meta;
type Story = StoryObj<typeof meta>;

export const Fields: Story = {
  render: () => (
    <>
      <Field id="story-name" label="Name">
        <Input id="story-name" placeholder="e.g. Red lentil soup" />
      </Field>
      <Field id="story-notes" label="Notes" optional>
        <Input id="story-notes" />
      </Field>
    </>
  ),
};

export const Invalid: Story = {
  name: "Field · invalid",
  render: () => (
    <Field id="story-invalid" label="Name">
      <Input id="story-invalid" aria-invalid aria-describedby="story-invalid-error" />
      <ErrorLine id="story-invalid-error">Give the dish a name.</ErrorLine>
    </Field>
  ),
};

const PREP = { quick: { label: "Quick" }, batch: { label: "Cook ahead" } };

function Choice() {
  const [value, setValue] = useState<keyof typeof PREP>("quick");
  return (
    <Segmented id="story-prep" label="Cooking" options={PREP} value={value} onChange={setValue} />
  );
}

export const Choices: Story = { render: () => <Choice /> };
