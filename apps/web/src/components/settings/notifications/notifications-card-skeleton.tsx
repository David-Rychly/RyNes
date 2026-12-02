import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@repo/ui/components/card";
import { Loading, SkeletonRows } from "@repo/ui/components/skeleton";

/** While the settings load. */
export function NotificationsCardSkeleton() {
  return (
    <Loading label="Loading notifications">
      <Card>
        <CardHeader>
          <CardTitle>Notifications</CardTitle>
          <CardDescription>A nudge from the app, even when it&apos;s closed.</CardDescription>
        </CardHeader>
        <CardContent>
          <SkeletonRows rows={2} />
        </CardContent>
      </Card>
    </Loading>
  );
}
