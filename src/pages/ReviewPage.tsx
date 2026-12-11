import { useState } from "react";
import { Sticker } from "@/components/art/Sticker";
import { Button } from "@/components/ui/Button";
import { ButtonLink } from "@/components/ui/ButtonLink";
import { EmptyState } from "@/components/ui/EmptyState";
import { journeyCopy } from "@/features/learning/journey-copy";
import { ResourceNotice } from "@/features/learning/ResourceNotice";
import { ReviewCard } from "@/features/learning/ReviewCard";
import { useLearner } from "@/features/learning/learner-context";
import type { ReviewQueue } from "@/features/learning/types";
import { useApiResource } from "@/features/learning/useApiResource";

export default function ReviewPage() {
  const [page, setPage] = useState(1);
  const { copy, locale } = useLearner();
  const journey = journeyCopy(locale);
  const { data, error, reload } = useApiResource<ReviewQueue>(`/review/queue?page=${page}`);
  return (
    <section className="academy-review">
      <header className="review-head">
        <Sticker pose="read" tint="plum" size="6rem" className="review-head__sticker" />
        <div>
          <h1>{copy.reviewTitle}</h1>
          <p className="review-head__sub">{journey.reviewSubtitle}</p>
        </div>
      </header>
      {!data ? <ResourceNotice error={error} retry={reload} /> : <>
        {data.items.length === 0 ? <EmptyState
            pose="sleep"
            tint="plum"
            title={journey.reviewEmptyTitle}
            description={copy.noCards}
            action={<ButtonLink to="/learn" variant="primary">{copy.backToJourney}</ButtonLink>}
          /> : (
          <ul className="academy-list academy-card-grid">
            {data.items.map((card) => (
              <li key={card.id}>
                <ReviewCard card={card} />
              </li>
            ))}
          </ul>
        )}
        {(page > 1 || data.hasMore) && <nav className="academy-actions" aria-label={copy.pagination}>
          <Button variant="secondary" type="button" disabled={page === 1} onClick={() => setPage(page - 1)}>{copy.previousPage}</Button>
          <Button variant="secondary" type="button" disabled={!data.hasMore} onClick={() => setPage(page + 1)}>{copy.nextPage}</Button>
        </nav>}
      </>}
    </section>
  );
}
