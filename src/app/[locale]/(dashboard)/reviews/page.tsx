import { prisma } from "@/lib/prisma";
import { getTranslations } from "next-intl/server";
import { ReviewsClient } from "@/components/modules/reviews/reviews-client";
import { requireModuleAccess } from "@/lib/auth-utils";
import { getDataScope, type DataScope } from "@/lib/data-scope";

async function getReviewsData(scope: DataScope) {
  // Build review-level filter: for scoped users, only show reviews where
  // they are the reviewee OR the reviewer.
  const reviewWhereFilter = scope.employeeIds !== null
    ? {
        where: {
          OR: [
            { revieweeId: { in: scope.employeeIds } },
            { reviewerId: { in: scope.employeeIds } },
          ],
        },
      }
    : {};

  const [cycles, competencies] = await Promise.all([
    prisma.reviewCycle.findMany({
      include: {
        reviews: {
          ...reviewWhereFilter,
          include: {
            reviewee: true,
            reviewer: true,
            competencies: {
              include: {
                competency: true,
              },
            },
          },
        },
      },
      orderBy: { startDate: "desc" },
    }),
    prisma.competency.findMany(),
  ]);

  // KPIs
  const allReviews = cycles.flatMap((c) => c.reviews);
  const activeCycles = cycles.filter(
    (c) => c.status === "IN_PROGRESS" || c.status === "CALIBRATION"
  ).length;
  const pendingReviews = allReviews.filter(
    (r) => r.status === "PENDING"
  ).length;
  const completedReviews = allReviews.filter(
    (r) => r.status === "COMPLETED"
  ).length;
  const ratingsWithValue = allReviews.filter(
    (r) => r.overallRating !== null && r.overallRating !== undefined
  );
  const avgRating =
    ratingsWithValue.length > 0
      ? ratingsWithValue.reduce((sum, r) => sum + (r.overallRating ?? 0), 0) /
        ratingsWithValue.length
      : 0;

  // Reviews by relationship type
  const relationshipCounts: Record<string, number> = {
    SELF: 0,
    MANAGER: 0,
    PEER: 0,
    DIRECT_REPORT: 0,
  };
  allReviews.forEach((r) => {
    if (relationshipCounts[r.relationship] !== undefined) {
      relationshipCounts[r.relationship]++;
    }
  });
  const reviewsByRelationship = Object.entries(relationshipCounts).map(
    ([relationship, count]) => ({ relationship, count })
  );

  // Competency ratings: average rating per competency
  const competencyRatingsMap: Record<string, { total: number; count: number }> =
    {};
  allReviews.forEach((review) => {
    review.competencies.forEach((rc) => {
      const name = rc.competency.name;
      if (!competencyRatingsMap[name]) {
        competencyRatingsMap[name] = { total: 0, count: 0 };
      }
      competencyRatingsMap[name].total += rc.rating;
      competencyRatingsMap[name].count++;
    });
  });
  const competencyRatings = Object.entries(competencyRatingsMap).map(
    ([name, data]) => ({
      competency: name,
      rating: Math.round((data.total / data.count) * 100) / 100,
      fullMark: 5,
    })
  );

  // Serialize cycles for the client
  const serializedCycles = cycles.map((cycle) => ({
    id: cycle.id,
    name: cycle.name,
    type: cycle.type,
    status: cycle.status,
    startDate: cycle.startDate.toISOString(),
    endDate: cycle.endDate.toISOString(),
    totalReviews: cycle.reviews.length,
    completedReviews: cycle.reviews.filter((r) => r.status === "COMPLETED")
      .length,
  }));

  // Recent reviews (last 10 completed or submitted)
  const recentReviews = allReviews
    .filter((r) => r.overallRating !== null && r.overallRating !== undefined)
    .sort((a, b) => {
      const dateA = a.submittedAt ? new Date(a.submittedAt).getTime() : 0;
      const dateB = b.submittedAt ? new Date(b.submittedAt).getTime() : 0;
      return dateB - dateA;
    })
    .slice(0, 10)
    .map((r) => ({
      id: r.id,
      revieweeName: `${r.reviewee.firstName} ${r.reviewee.lastName}`,
      reviewerName: `${r.reviewer.firstName} ${r.reviewer.lastName}`,
      relationship: r.relationship,
      rating: r.overallRating ?? 0,
      status: r.status,
    }));

  return {
    kpis: {
      activeCycles,
      pendingReviews,
      completedReviews,
      avgRating,
    },
    cycles: serializedCycles,
    reviewsByRelationship,
    competencyRatings,
    recentReviews,
  };
}

export default async function ReviewsPage() {
  const ctx = await requireModuleAccess("reviews");
  const scope = await getDataScope(ctx);
  const t = await getTranslations("reviews");
  const data = await getReviewsData(scope);

  return <ReviewsClient data={data} role={ctx.role} />;
}
