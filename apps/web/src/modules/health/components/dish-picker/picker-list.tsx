"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, Utensils } from "lucide-react";
import type { Dish } from "@repo/shared/health";
import { cn } from "@repo/ui/lib/utils";
import { Button, buttonVariants } from "@repo/ui/components/button";
import { EmptyState } from "@repo/ui/components/empty-state";
import { Input } from "@repo/ui/components/input";
import { DishOption } from "./dish-option";

/** Search and the dishes for one meal. */
export function PickerList({
  dishes,
  currentId,
  onChoose,
}: {
  dishes: Dish[];
  currentId: string | undefined;
  onChoose: (dish: Dish | null) => void;
}) {
  const [search, setSearch] = useState("");
  const found = dishes.filter((d) => d.name.toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <div className="flex min-h-0 flex-col gap-3">
      {dishes.length > 0 ? (
        <div className="relative">
          <Search
            aria-hidden
            className="pointer-events-none absolute top-1/2 left-2 size-3.5 -translate-y-1/2 text-muted-foreground"
            strokeWidth={1.75}
          />
          <Input
            type="search"
            aria-label="Search dishes"
            placeholder="Search dishes"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-7"
          />
        </div>
      ) : null}
      {found.length > 0 ? (
        <ul className="-mx-3 max-h-[50dvh] overflow-y-auto">
          {found.map((dish) => (
            <DishOption
              key={dish.id}
              dish={dish}
              selected={dish.id === currentId}
              onChoose={() => onChoose(dish)}
            />
          ))}
        </ul>
      ) : (
        <EmptyState
          icon={<Utensils />}
          title={dishes.length > 0 ? "No dish matches" : "No dishes for this meal yet"}
          description={dishes.length > 0 ? "Try another word." : "Add one on the Dishes page."}
        />
      )}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t pt-3">
        <Link
          href="/health/dishes"
          className={cn(buttonVariants({ variant: "link", size: "sm" }), "px-0")}
        >
          Manage dishes
        </Link>
        {currentId ? (
          <Button variant="outline" size="sm" onClick={() => onChoose(null)}>
            Clear this meal
          </Button>
        ) : null}
      </div>
    </div>
  );
}
