import { useStudy } from "../learning/StudyProvider";
import { Button } from "../ui/Button";
import { PaintedScene } from "../art/PaintedScene";
export function CTA() {
  const { start } = useStudy();
  return (
    <section className="adventure-cta container">
      <div>
        <p>Mỗi ngày một chút lớn lên.</p>
        <h2>
          Hành trình của bạn
          <br />
          bắt đầu từ đây.
        </h2>
        <Button onClick={() => start()}>Cùng Mầm bắt đầu</Button>
      </div>
      <PaintedScene variant="river" alt="Phố đèn lồng bên dòng sông" />
    </section>
  );
}
