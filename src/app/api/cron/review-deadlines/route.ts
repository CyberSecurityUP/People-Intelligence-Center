import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyCronAuth } from "../utils";
import { notify } from "@/lib/notifications";
import { reviewDeadlineTemplate } from "@/lib/notifications/templates";

export async function POST(request: NextRequest) {
  const authError = verifyCronAuth(request);
  if (authError) return authError;

  const threeDaysFromNow = new Date();
  threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);

  // Find review cycles ending in the next 3 days
  const cycles = await prisma.reviewCycle.findMany({
    where: {
      status: "IN_PROGRESS",
      endDate: { lte: threeDaysFromNow },
    },
    include: {
      reviews: {
        where: { status: "PENDING" },
        include: {
          reviewer: { include: { user: true } },
        },
      },
    },
  });

  let sent = 0;

  for (const cycle of cycles) {
    const daysLeft = Math.ceil(
      (cycle.endDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );

    // Group pending reviews by reviewer
    const reviewerMap = new Map<string, number>();
    for (const review of cycle.reviews) {
      const count = reviewerMap.get(review.reviewerId) || 0;
      reviewerMap.set(review.reviewerId, count + 1);
    }

    for (const review of cycle.reviews) {
      if (!review.reviewer.user) continue;
      const pendingCount = reviewerMap.get(review.reviewerId) || 1;

      const content = reviewDeadlineTemplate({
        cycleName: cycle.name,
        daysLeft,
        pendingCount,
      });

      await notify("review_deadline", review.reviewer.user.id, review.reviewer.email, content);
      sent++;

      // Remove from map to avoid duplicate notifications per reviewer
      reviewerMap.delete(review.reviewerId);
    }
  }

  return NextResponse.json({ success: true, sent });
}
