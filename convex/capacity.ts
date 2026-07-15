import type { Id } from "./_generated/dataModel";
import type { MutationCtx, QueryCtx } from "./_generated/server";

export const LEGACY_ACTIVE_ROWS_PER_STATUS_LIMIT = 2000;

type SeatUsageResult =
  | { activeSeats: number; status: "available" }
  | { status: "unavailable" };

async function readLegacySeatUsage(
  ctx: QueryCtx | MutationCtx,
  classSlug: string,
  excludeRegistrationId?: Id<"registrations">,
): Promise<SeatUsageResult> {
  const [pendingRows, confirmedRows] = await Promise.all([
    ctx.db
      .query("registrations")
      .withIndex("by_classSlug_and_registrationStatus", (q) =>
        q.eq("classSlug", classSlug).eq("registrationStatus", "pending"),
      )
      .take(LEGACY_ACTIVE_ROWS_PER_STATUS_LIMIT + 1),
    ctx.db
      .query("registrations")
      .withIndex("by_classSlug_and_registrationStatus", (q) =>
        q.eq("classSlug", classSlug).eq("registrationStatus", "confirmed"),
      )
      .take(LEGACY_ACTIVE_ROWS_PER_STATUS_LIMIT + 1),
  ]);

  if (
    pendingRows.length > LEGACY_ACTIVE_ROWS_PER_STATUS_LIMIT ||
    confirmedRows.length > LEGACY_ACTIVE_ROWS_PER_STATUS_LIMIT
  ) {
    return { status: "unavailable" };
  }

  return {
    activeSeats: [...pendingRows, ...confirmedRows].reduce(
      (total, row) =>
        row._id === excludeRegistrationId || row.canceledAt
          ? total
          : total + row.seats,
      0,
    ),
    status: "available",
  };
}

export async function readClassSeatUsage(
  ctx: QueryCtx | MutationCtx,
  classSlug: string,
): Promise<SeatUsageResult> {
  const counter = await ctx.db
    .query("classSeatUsage")
    .withIndex("by_classSlug", (q) => q.eq("classSlug", classSlug))
    .unique();
  return counter
    ? { activeSeats: counter.activeSeats, status: "available" }
    : await readLegacySeatUsage(ctx, classSlug);
}

export async function adjustClassSeatUsage(
  ctx: MutationCtx,
  classSlug: string,
  delta: number,
  excludeRegistrationId?: Id<"registrations">,
): Promise<SeatUsageResult> {
  const counter = await ctx.db
    .query("classSeatUsage")
    .withIndex("by_classSlug", (q) => q.eq("classSlug", classSlug))
    .unique();

  if (counter) {
    const activeSeats = Math.max(counter.activeSeats + delta, 0);
    await ctx.db.patch(counter._id, { activeSeats, updatedAt: Date.now() });
    return { activeSeats, status: "available" };
  }

  const legacy = await readLegacySeatUsage(
    ctx,
    classSlug,
    excludeRegistrationId,
  );
  if (legacy.status === "unavailable") return legacy;

  const activeSeats = Math.max(legacy.activeSeats + delta, 0);
  await ctx.db.insert("classSeatUsage", {
    activeSeats,
    classSlug,
    initializedAt: Date.now(),
    updatedAt: Date.now(),
  });
  return { activeSeats, status: "available" };
}
