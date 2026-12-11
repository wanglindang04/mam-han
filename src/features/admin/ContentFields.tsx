import type { ContentKind } from "./admin-model";
import { MatchPairsFields, blankPairs, matchFields } from "./MatchPairsFields";
import { useId } from 'react';

export interface ExerciseValue {
  type: "singleChoice" | "pinyin" | "hanzi" | "match";
  prompt: string;
  cue: string;
  options: { id: string; text: string }[];
  expected: string;
  feedback: string;
  reviewTargetId: string;
  skill: "recognition" | "pinyin" | "hanziInput";
  /** Tên chặng khi bài có nhiều chặng (ví dụ "Ghép nghĩa"). */
  stage?: string;
}
export const blankExercise = (): ExerciseValue => ({
  type: "singleChoice",
  prompt: "",
  cue: "",
  options: [
    { id: "a", text: "" },
    { id: "b", text: "" },
    { id: "c", text: "" },
  ],
  expected: "a",
  feedback: "",
  reviewTargetId: "",
  skill: "recognition",
});
export function defaultBody(kind: ContentKind): Record<string, unknown> {
  const common = {
    source: "original-demo",
    license: "project-original-demo",
    mediaIds: [],
  };
  if (kind === "vocabulary" || kind === "character")
    return {
      ...common,
      glyph: "",
      traditional: "",
      pinyin: "",
      meaningVi: "",
      meaningEn: "",
      ...(kind === "character" ? { radical: "", strokeSource: "" } : {}),
    };
  if (kind === "grammar")
    return {
      ...common,
      pattern: "",
      explanationVi: "",
      explanationEn: "",
      examples: [""],
    };
  if (kind === "sentence")
    return {
      ...common,
      chinese: "",
      pinyin: "",
      translationVi: "",
      translationEn: "",
    };
  if (kind === "exercise") return { ...blankExercise(), ...common };
  if (kind === "lesson")
    return {
      ...common,
      position: 30,
      prerequisiteId: null,
      passPercent: 80,
      exercises: [blankExercise()],
    };
  return {
    ...common,
    course: "",
    region: "",
    chapters: [{ title: "", lessonIds: [] }],
  };
}

export function TextField({
  label,
  value,
  onChange,
  required = true,
  area = false,
  type = "text",
  hint,
}: {
  label: string;
  value: unknown;
  onChange: (value: string) => void;
  required?: boolean;
  area?: boolean;
  type?: string;
  hint?: string;
}) {
  const hintId=useId();
  return (
    <label className="admin-field">
      <span>
        {label}
        {required && <b aria-hidden="true"> *</b>}
      </span>
      {area ? (
        <textarea
          aria-label={label}
          aria-describedby={hint?hintId:undefined}
          className="admin-input"
          rows={3}
          required={required}
          maxLength={2000}
          value={String(value ?? "")}
          onChange={(event) => onChange(event.target.value)}
        />
      ) : (
        <input
          aria-label={label}
          aria-describedby={hint?hintId:undefined}
          className="admin-input"
          type={type}
          required={required}
          maxLength={type === "number" ? undefined : 2000}
          value={String(value ?? "")}
          onChange={(event) => onChange(event.target.value)}
        />
      )}{" "}
      {hint && <small id={hintId}>{hint}</small>}
    </label>
  );
}

export function ExerciseFields({
  value,
  onChange,
  targets,
}: {
  value: ExerciseValue;
  onChange: (value: ExerciseValue) => void;
  targets: { id: string; glyph: string; pinyin: string }[];
}) {
  const set = (key: string, next: unknown) =>
    onChange({ ...value, [key]: next });
  return (
    <div className="admin-exercise-fields">
      <div className="admin-form-grid">
        <label className="admin-field">
          <span>Dạng câu hỏi</span>
          <select
            className="admin-input"
            value={value.type}
            onChange={(event) =>
              onChange({
                ...value,
                type: event.target.value as ExerciseValue["type"],
                skill:
                  event.target.value === "pinyin"
                    ? "pinyin"
                    : event.target.value === "hanzi"
                      ? "hanziInput"
                      : "recognition",
                ...(event.target.value === "singleChoice"
                  ? { expected: "a", options: blankExercise().options }
                  : event.target.value === "match"
                    ? matchFields(blankPairs())
                    : { expected: "", options: [] }),
              })
            }
          >
            <option value="singleChoice">Chọn một đáp án</option>
            <option value="pinyin">Nhập Pinyin</option>
            <option value="hanzi">Gõ chữ Hán</option>
            <option value="match">Ghép nối</option>
          </select>
        </label>
        <label className="admin-field">
          <span>Kiến thức liên kết *</span>
          <select
            className="admin-input"
            required
            value={value.reviewTargetId}
            onChange={(event) => set("reviewTargetId", event.target.value)}
          >
            <option value="">Chọn kiến thức…</option>
            {targets.map((target) => (
              <option key={target.id} value={target.id}>
                {target.glyph} · {target.pinyin} ({target.id})
              </option>
            ))}
          </select>
        </label>
      </div>
      <TextField
        label="Chặng"
        required={false}
        hint="Các câu liền nhau cùng tên chặng được gom thành một chặng trên thanh tiến độ."
        value={value.stage ?? ""}
        onChange={(next) => set("stage", next || undefined)}
      />
      <TextField
        label="Yêu cầu"
        value={value.prompt}
        onChange={(next) => set("prompt", next)}
      />
      <TextField
        label="Nội dung / chữ gợi ý"
        value={value.cue}
        onChange={(next) => set("cue", next)}
      />
      {value.type === "match" ? (
        <>
          <MatchPairsFields value={value} onChange={(fields) => onChange({ ...value, ...fields })} />
          <label className="admin-field">
            <span>Kỹ năng ôn tập</span>
            <select
              className="admin-input"
              value={value.skill}
              onChange={(event) => set("skill", event.target.value)}
            >
              <option value="recognition">Nhận diện nghĩa</option>
              <option value="pinyin">Cách đọc</option>
            </select>
          </label>
        </>
      ) : value.type === "singleChoice" ? (
        <>
          <div className="admin-form-grid">
            {value.options.map((option, index) => (
              <TextField
                key={option.id}
                label={`Lựa chọn ${option.id.toUpperCase()}`}
                value={option.text}
                onChange={(text) =>
                  set(
                    "options",
                    value.options.map((old, i) =>
                      i === index ? { ...old, text } : old,
                    ),
                  )
                }
              />
            ))}
          </div>
          <label className="admin-field">
            <span>Đáp án đúng</span>
            <select
              className="admin-input"
              value={value.expected}
              onChange={(event) => set("expected", event.target.value)}
            >
              {value.options.map((option) => (
                <option key={option.id} value={option.id}>
                  {option.id.toUpperCase()} · {option.text || "Chưa nhập"}
                </option>
              ))}
            </select>
          </label>
        </>
      ) : (
        <TextField
          label={
            value.type === "hanzi"
              ? "Chữ Hán đáp án"
              : "Pinyin chuẩn (có thanh)"
          }
          value={value.expected}
          onChange={(next) => set("expected", next)}
        />
      )}
      <TextField
        label="Giải thích sau khi trả lời"
        area
        value={value.feedback}
        onChange={(next) => set("feedback", next)}
      />
    </div>
  );
}

export function ContentFields({
  kind,
  body,
  onChange,
  targets,
  lessons,
}: {
  kind: ContentKind;
  body: Record<string, unknown>;
  onChange: (body: Record<string, unknown>) => void;
  targets: { id: string; glyph: string; pinyin: string }[];
  lessons: { id: string; title: string; position: number }[];
}) {
  const set = (key: string, value: unknown) =>
    onChange({ ...body, [key]: value });
  const text = (key: string, label: string, required = true, area = false) => (
    <TextField
      key={key}
      label={label}
      value={body[key]}
      required={required}
      area={area}
      onChange={(value) => set(key, value)}
    />
  );
  return (
    <>
      {(kind === "character" || kind === "vocabulary") && (
        <>
          <div className="admin-form-grid">
            {text("glyph", "Chữ / từ giản thể")}
            {text("traditional", "Phồn thể", false)}
            {text("pinyin", "Pinyin")}
            {kind === "character" && text("radical", "Bộ thủ", false)}
          </div>
          <div className="admin-form-grid">
            {text("meaningVi", "Nghĩa tiếng Việt", true, true)}
            {text("meaningEn", "Nghĩa tiếng Anh", true, true)}
          </div>
          {kind === "character" &&
            text("strokeSource", "Nguồn dữ liệu nét", false)}
        </>
      )}
      {kind === "sentence" && (
        <>
          {text("chinese", "Câu tiếng Trung", true, true)}
          {text("pinyin", "Pinyin")}
          <div className="admin-form-grid">
            {text("translationVi", "Dịch tiếng Việt", true, true)}
            {text("translationEn", "Dịch tiếng Anh", true, true)}
          </div>
        </>
      )}
      {kind === "grammar" && (
        <>
          {text("pattern", "Cấu trúc")}
          <div className="admin-form-grid">
            {text("explanationVi", "Giải thích tiếng Việt", true, true)}
            {text("explanationEn", "Giải thích tiếng Anh", true, true)}
          </div>
          <TextField
            label="Ví dụ (mỗi dòng một câu)"
            area
            value={((body.examples as string[]) ?? []).join("\n")}
            onChange={(value) => set("examples", value.split("\n"))}
          />
        </>
      )}
      {kind === "exercise" && (
        <ExerciseFields
          value={body as unknown as ExerciseValue}
          onChange={(value) => onChange({ ...body, ...value })}
          targets={targets}
        />
      )}
      {kind === "lesson" && (
        <>
          <div className="admin-form-grid">
            <TextField
              label="Thứ tự"
              type="number"
              value={body.position}
              onChange={(value) => set("position", Number(value))}
            />
            <TextField
              label="Điểm đạt (%)"
              type="number"
              value={body.passPercent}
              onChange={(value) => set("passPercent", Number(value))}
            />
          </div>
          <label className="admin-field">
            <span>Bài điều kiện trước</span>
            <select
              className="admin-input"
              value={String(body.prerequisiteId ?? "")}
              onChange={(event) =>
                set("prerequisiteId", event.target.value || null)
              }
            >
              <option value="">Không có</option>
              {lessons.map((lesson) => (
                <option key={lesson.id} value={lesson.id}>
                  {lesson.title}
                </option>
              ))}
            </select>
          </label>
          <div className="admin-section-title">
            <h3>Các câu hỏi</h3>
            <button
              className="admin-text-link"
              type="button"
              onClick={() =>
                set("exercises", [
                  ...(body.exercises as ExerciseValue[]),
                  blankExercise(),
                ])
              }
            >
              + Thêm câu hỏi
            </button>
          </div>
          {(body.exercises as ExerciseValue[]).map((exercise, index) => (
            <details className="admin-exercise-item" key={index} open>
              <summary>
                Câu {index + 1} · {exercise.prompt || "Câu hỏi mới"}
              </summary>
              <ExerciseFields
                value={exercise}
                targets={targets}
                onChange={(value) =>
                  set(
                    "exercises",
                    (body.exercises as ExerciseValue[]).map((old, i) =>
                      i === index ? value : old,
                    ),
                  )
                }
              />
              <div className="admin-step-controls">
                <button
                  type="button"
                  disabled={index === 0}
                  onClick={() => {
                    const list = [...(body.exercises as ExerciseValue[])];
                    [list[index - 1], list[index]] = [
                      list[index],
                      list[index - 1],
                    ];
                    set("exercises", list);
                  }}
                >
                  Lên
                </button>
                <button
                  type="button"
                  disabled={
                    index === (body.exercises as ExerciseValue[]).length - 1
                  }
                  onClick={() => {
                    const list = [...(body.exercises as ExerciseValue[])];
                    [list[index + 1], list[index]] = [
                      list[index],
                      list[index + 1],
                    ];
                    set("exercises", list);
                  }}
                >
                  Xuống
                </button>
                <button
                  type="button"
                  disabled={(body.exercises as ExerciseValue[]).length === 1}
                  onClick={() =>
                    set(
                      "exercises",
                      (body.exercises as ExerciseValue[]).filter(
                        (_, i) => i !== index,
                      ),
                    )
                  }
                >
                  Xóa câu
                </button>
              </div>
            </details>
          ))}
        </>
      )}
      {kind === "curriculum" && (
        <>
          <div className="admin-form-grid">
            {text("course", "Tên khóa học")}
            {text("region", "Vùng học")}
          </div>
          {(body.chapters as { title: string; lessonIds: string[] }[]).map(
            (chapter, index) => (
              <div className="admin-exercise-item" key={index}>
                <TextField
                  label={`Chương ${index + 1}`}
                  value={chapter.title}
                  onChange={(title) =>
                    set(
                      "chapters",
                      (body.chapters as (typeof chapter)[]).map((old, i) =>
                        i === index ? { ...old, title } : old,
                      ),
                    )
                  }
                />
                <label className="admin-field">
                  <span>Bài học trong chương (giữ Ctrl để chọn nhiều)</span>
                  <select
                    className="admin-input admin-multi-select"
                    multiple
                    value={chapter.lessonIds}
                    onChange={(event) =>
                      set(
                        "chapters",
                        (body.chapters as (typeof chapter)[]).map((old, i) =>
                          i === index
                            ? {
                                ...old,
                                lessonIds: [
                                  ...event.target.selectedOptions,
                                ].map((option) => option.value),
                              }
                            : old,
                        ),
                      )
                    }
                  >
                    {lessons.map((lesson) => (
                      <option key={lesson.id} value={lesson.id}>
                        {lesson.title}
                      </option>
                    ))}
                  </select>
                </label>
                <button
                  type="button"
                  className="admin-text-link"
                  disabled={(body.chapters as unknown[]).length === 1}
                  onClick={() =>
                    set(
                      "chapters",
                      (body.chapters as unknown[]).filter(
                        (_, i) => i !== index,
                      ),
                    )
                  }
                >
                  Xóa chương
                </button>
              </div>
            ),
          )}
          <button
            type="button"
            className="admin-text-link"
            onClick={() =>
              set("chapters", [
                ...(body.chapters as unknown[]),
                { title: "", lessonIds: [] },
              ])
            }
          >
            + Thêm chương
          </button>
        </>
      )}
      <div className="admin-section-title">
        <h3>Nguồn & giấy phép</h3>
      </div>
      <div className="admin-form-grid">
        {text("source", "Nguồn học liệu")}
        {text("license", "Quyền sử dụng / giấy phép")}
      </div>
      <TextField
        label="ID ảnh đính kèm"
        required={false}
        hint="Lấy ID tại Thư viện media. Phân cách bằng dấu phẩy."
        value={((body.mediaIds as string[]) ?? []).join(", ")}
        onChange={(value) =>
          set(
            "mediaIds",
            value
              .split(",")
              .map((id) => id.trim())
              .filter(Boolean),
          )
        }
      />
    </>
  );
}
