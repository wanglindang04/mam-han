import { useEffect, useRef, useState } from "react";
import type { Vocabulary } from "@/data/vocabulary";
import { VocabularyCard } from "./VocabularyCard";
import { Button } from "../ui/Button";
import { Icon } from "../ui/Icon";
import { ProgressBar } from "../ui/ProgressBar";
import { RabbitMark } from "../art/RabbitMark";
export function ReviewSession({
  open,
  onClose,
  words,
  onComplete,
  title = "Một hạt mầm mỗi ngày",
}: {
  open: boolean;
  onClose: () => void;
  words: Vocabulary[];
  onComplete: () => void;
  title?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const [index, setIndex] = useState(0),
    [revealed, setRevealed] = useState(false),
    [known, setKnown] = useState(0);
  const [retry, setRetry] = useState<Vocabulary[]>([]);
  const [round, setRound] = useState<Vocabulary[]>(words);
  const [done, setDone] = useState(false);
  useEffect(() => {
    if (open && !dialog.current?.open) {
      opener.current = document.activeElement as HTMLElement;
      setIndex(0);
      setRevealed(false);
      setKnown(0);
      setRetry([]);
      setRound(words);
      setDone(false);
      dialog.current?.showModal();
    }
    if (!open && dialog.current?.open) {
      dialog.current.close();
      opener.current?.focus();
    }
  }, [open, words]);
  useEffect(() => {
    if (!open) return;
    const prior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prior;
    };
  }, [open]);
  function rate(remembered: boolean) {
    const pending = remembered ? retry : [...retry, round[index]];
    if (remembered) setKnown((v) => v + 1);
    if (index + 1 < round.length) {
      setRetry(pending);
      setIndex((v) => v + 1);
      setRevealed(false);
      return;
    }
    if (pending.length) {
      setRound(pending);
      setRetry([]);
      setIndex(0);
      setRevealed(false);
      return;
    }
    setDone(true);
    onComplete();
  }
  return (
    <dialog
      ref={dialog}
      className="review-dialog"
      aria-label="Phiên ôn tập từ vựng"
      onKeyDown={(e) => {
        if (e.key !== "Tab") return;
        const controls = [
          ...e.currentTarget.querySelectorAll<HTMLElement>(
            'button:not(:disabled),a[href],input:not(:disabled),[tabindex="0"]',
          ),
        ].filter((el) => el.getClientRects().length);
        const first = controls[0],
          last = controls[controls.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClose={() => {
        opener.current?.focus();
        if (open) onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          const r = e.currentTarget.getBoundingClientRect();
          if (
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom
          )
            onClose();
        }
      }}
    >
      <div className="review-top">
        <span className="eyebrow">GÓC HỌC NHỎ</span>
        <button
          className="icon-button"
          onClick={onClose}
          aria-label="Đóng phiên ôn tập"
        >
          <Icon name="close" />
        </button>
      </div>
      {!round.length ? (
        <>
          <h2>Chưa có thẻ từ</h2>
          <p>Hãy thêm từ vựng để bắt đầu phiên học.</p>
          <Button onClick={onClose}>Đóng</Button>
        </>
      ) : done ? (
        <div className="review-success">
          <RabbitMark className="review-rabbit" />
          <h2>Một bước nhỏ, thật đáng nhớ.</h2>
          <p>
            Bạn đã ghi nhớ {words.length} từ trong phiên học này. Hẹn gặp lại
            vào ngày mai!
          </p>
          <Button onClick={onClose}>Hoàn thành</Button>
        </div>
      ) : (
        <>
          <h2>{title}</h2>
          <p className="review-hint">
            {known} / {words.length} từ đã nhớ · Từ chưa nhớ sẽ xuất hiện lại
          </p>
          <ProgressBar value={known} max={words.length} label="Từ đã ghi nhớ" />
          <VocabularyCard
            word={round[index]}
            revealed={revealed}
            onReveal={() => setRevealed((v) => !v)}
          />
          <div className="review-actions">
            {revealed ? (
              <>
                <Button variant="secondary" onClick={() => rate(false)}>
                  Cần ôn thêm
                </Button>
                <Button onClick={() => rate(true)}>
                  <Icon name="check" size={18} />
                  Đã nhớ
                </Button>
              </>
            ) : (
              <Button onClick={() => setRevealed(true)}>Xem đáp án</Button>
            )}
          </div>
        </>
      )}
    </dialog>
  );
}
