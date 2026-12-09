import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "./hover-card";

const meta = {
  title: "Base/Hover card",
  component: HoverCard,
} satisfies Meta<typeof HoverCard>;

export default meta;
type Story = StoryObj<typeof meta>;

/** Extra detail on hover or focus. Touch screens don't hover, so what it shows must be reachable elsewhere too. */
export const Default: Story = {
  render: () => (
    <HoverCard>
      <HoverCardTrigger href="https://www.jobs.cz/" className="text-primary-strong underline">
        jobs.cz
      </HoverCardTrigger>
      <HoverCardContent className="p-4">
        <p className="type-body-strong">React developer</p>
        <p className="type-small text-muted-foreground">Full-time in Prague, React and TypeScript.</p>
      </HoverCardContent>
    </HoverCard>
  ),
};

export const Open: Story = {
  render: () => (
    <HoverCard defaultOpen>
      <HoverCardTrigger render={<span tabIndex={0} />}>Call with recruiter</HoverCardTrigger>
      <HoverCardContent className="p-4">
        <p className="type-small">28 Nov · Waiting</p>
        <p className="type-small text-muted-foreground">Asked about notice period and salary.</p>
      </HoverCardContent>
    </HoverCard>
  ),
};
