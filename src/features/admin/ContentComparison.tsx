import type { ContentItem } from "./admin-model";
function flatten(
  value: unknown,
  path = "",
  result: Record<string, string> = {},
) {
  if (value !== null && typeof value === "object") {
    for (const [key, item] of Object.entries(value))
      flatten(item, path ? `${path}.${key}` : key, result);
  } else result[path] = String(value ?? "—");
  return result;
}
const labels: Record<string, string> = {
  title: "Tiêu đề",
  summary: "Mô tả",
  glyph: "Chữ / từ",
  traditional: "Phồn thể",
  pinyin: "Pinyin",
  meaningVi: "Nghĩa Việt",
  meaningEn: "Nghĩa Anh",
  source: "Nguồn",
  license: "Giấy phép",
  prompt: "Yêu cầu",
  cue: "Gợi ý",
  expected: "Đáp án",
  feedback: "Giải thích",
};
export function ContentComparison({ item }: { item: ContentItem }) {
  const previous = item.versions?.find(
    (version) => version.version === item.publishedVersion,
  );
  if (!previous) return null;
  const before = flatten({
      title: previous.title,
      summary: previous.summary,
      body: previous.body,
    }),
    after = flatten({
      title: item.title,
      summary: item.summary,
      body: item.body,
    });
  const paths = [
    ...new Set([...Object.keys(before), ...Object.keys(after)]),
  ].filter((path) => before[path] !== after[path]);
  return (
    <details className="admin-card admin-comparison">
      <summary>
        So sánh với bản phát hành v{item.publishedVersion}
        <small>{paths.length} trường thay đổi</small>
      </summary>
      {!paths.length ? (
        <p className="admin-muted">Chưa có thay đổi so với bản phát hành.</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>TRƯỜNG</th>
                <th>BẢN ĐÃ PHÁT HÀNH</th>
                <th>BẢN HIỆN TẠI</th>
              </tr>
            </thead>
            <tbody>
              {paths.slice(0, 200).map((path) => (
                <tr key={path}>
                  <td>
                    {labels[path.split(".").at(-1)!] ??
                      path.replace(/^body\./, "")}
                  </td>
                  <td className="admin-diff-before">{before[path] ?? "—"}</td>
                  <td className="admin-diff-after">{after[path] ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </details>
  );
}
