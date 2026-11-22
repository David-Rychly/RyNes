import type { Meta, StoryObj } from "@storybook/nextjs-vite";
import { Button } from "./button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "./card";

const meta = {
  title: "Base/Card",
  component: Card,
  parameters: { layout: "padded" },
} satisfies Meta<typeof Card>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <Card className="max-w-sm">
      <CardHeader>
        <CardTitle>Shopping list</CardTitle>
        <CardDescription>Dad added milk 10 min ago</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="type-stat">7</div>
      </CardContent>
      <CardFooter>
        <Button variant="outline" size="sm">
          Open list
        </Button>
      </CardFooter>
    </Card>
  ),
};

/** Supporting information next to the main card: a lighter fill with a hairline. */
export const Side: Story = {
  render: () => (
    <div className="grid max-w-2xl grid-cols-1 items-start gap-stack sm:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>Home tasks</CardTitle>
          <CardDescription>4 open, 2 due this week</CardDescription>
        </CardHeader>
        <CardFooter>
          <Button size="sm">Pick a task for me</Button>
        </CardFooter>
      </Card>
      <Card variant="side">
        <CardHeader>
          <CardTitle>Fuel prices</CardTitle>
          <CardDescription>Cheapest at Shell, 42,90 Kč</CardDescription>
        </CardHeader>
      </Card>
    </div>
  ),
};
