import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { journeyCopy } from "./journey-copy";
import { useLearner } from "./learner-context";
import type { IntroCard } from "./types";

// Thẻ từ mới hiển thị trước câu hỏi của bài học từ: xem lần lượt từng từ rồi mới luyện tập.
export function IntroDeck({ cards, onDone }: { cards: IntroCard[]; onDone: () => void }) {
  const [index, setIndex] = useState(0);
  const { learner: { preferences }, locale } = useLearner();
  const words = journeyCopy(locale);
  const card = cards[index];
  const english = preferences.supportLocale === "en";
  const traditionalFirst = preferences.scriptPreference === "traditional" && card.traditional;
  const glyph = traditionalFirst ? card.traditional! : card.hanzi;
  const alternate = preferences.scriptPreference === "both" ? card.traditional : null;
  const last = index === cards.length - 1;

  return (
    <section className="academy-panel intro-deck" aria-labelledby="intro-deck-title" aria-roledescription="carousel">
      <header className="intro-deck__head">
        <h2 id="intro-deck-title">{words.introTitle}</h2>
        <span className="intro-deck__count" aria-live="polite">{words.introCount(index + 1, cards.length)}</span>
      </header>

      <article className="intro-card" key={card.hanzi + index} aria-roledescription="slide">
        <p className="intro-card__glyph" lang={traditionalFirst ? "zh-Hant" : "zh-Hans"}>{glyph}</p>
        {alternate && (
          <p className="intro-card__alternate">
            <span className="sr-only">{words.introTraditional}: </span>
            <span lang="zh-Hant">{alternate}</span>
          </p>
        )}
        {preferences.pinyinMode !== "hide" && <p className="intro-card__pinyin" lang="zh-Latn">{card.pinyin}</p>}
        <p className="intro-card__meaning" lang={english ? "en" : "vi"}>{english ? card.meaningEn : card.meaningVi}</p>
        {card.note && !english && <p className="intro-card__note" lang="vi">{card.note}</p>}
        {card.example && (
          <div className="intro-card__example">
            <span className="dash-label">{words.introExample}</span>
            <p className="intro-card__example-zh" lang="zh-Hans">{card.example.zh}</p>
            {preferences.pinyinMode !== "hide" && <p lang="zh-Latn">{card.example.pinyin}</p>}
            <p lang={english ? "en" : "vi"}>{english ? card.example.en : card.example.vi}</p>
          </div>
        )}
      </article>

      <ol className="intro-deck__dots" aria-hidden="true">
        {cards.map((item, dot) => <li key={item.hanzi + dot} data-active={dot === index || undefined} />)}
      </ol>

      <div className="intro-deck__actions">
        <Button type="button" variant="secondary" disabled={index === 0} onClick={() => setIndex(index - 1)}>
          {words.introPrevious}
        </Button>
        {last ? (
          <Button type="button" onClick={onDone}>
            <Icon name="play" size={18} />
            {words.introPractice}
          </Button>
        ) : (
          <Button type="button" onClick={() => setIndex(index + 1)}>
            {words.introNext}
          </Button>
        )}
      </div>
    </section>
  );
}
