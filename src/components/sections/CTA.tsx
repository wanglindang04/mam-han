import { ButtonLink } from "../ui/ButtonLink";
import { PaintedScene } from "../art/PaintedScene";
export function CTA() {
  return (
    <section className="adventure-cta container">
      <div>
        <p>Mỗi ngày một chút lớn lên.</p>
        <h2>
          Hành trình của bạn
          <br />
          bắt đầu từ đây.
        </h2>
        <ButtonLink to="/learn">Vào lớp</ButtonLink>
      </div>
      <PaintedScene variant="river" alt="Phố đèn lồng bên dòng sông" />
    </section>
  );
}
