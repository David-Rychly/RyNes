import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@repo/ui/components/card";
import { Loading, SkeletonRows } from "@repo/ui/components/skeleton";

/** While the list loads. Fades in late, so it never flashes for people who don't get the card at all. */
export function AccountsCardSkeleton() {
  return (
    <Loading label="Loading family accounts">
      <Card>
        <CardHeader>
          <CardTitle>Family accounts</CardTitle>
          <CardDescription>Who can sign in. You pick their password and tell them.</CardDescription>
        </CardHeader>
        <CardContent>
          <SkeletonRows rows={3} />
        </CardContent>
      </Card>
    </Loading>
  );
}
