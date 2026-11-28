import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { health, noHealth, storyToday, succeed } from "../fixtures";
import { MyHealth } from "./my-health";
import { MyHealthSkeleton } from "./my-health-skeleton";

const meta = {
  title: "Health/My health",
  component: MyHealth,
  decorators: [(Story) => <div className="flex max-w-2xl flex-col gap-6">{Story()}</div>],
  args: {
    health,
    today: storyToday,
    actions: { saveProfile: succeed, saveWeight: succeed, removeWeight: succeed },
  },
} satisfies Meta<typeof MyHealth>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const FirstVisit: Story = { args: { health: noHealth } };

export const Loading: Story = { render: () => <MyHealthSkeleton /> };
