import { useCallback, useEffect, useState } from "react";
import { api, type ApiError } from "./api";

export function useApiResource<T>(
  path: string,
  { keepData = false, enabled = true } = {},
) {
  const [revision, setRevision] = useState(0);
  const [result, setResult] = useState<{
    path: string;
    revision: number;
    data?: T;
    error?: ApiError | Error;
  }>();

  useEffect(() => {
    if (!enabled) return;
    const controller = new AbortController();
    void api<T>(path, { signal: controller.signal }).then(
      (data) => {
        if (!controller.signal.aborted) setResult({ path, revision, data });
      },
      (error: ApiError | Error) => {
        if (!controller.signal.aborted) setResult({ path, revision, error });
      },
    );
    return () => controller.abort();
  }, [path, revision, enabled]);

  const current =
    result?.path === path &&
    (result.revision === revision || (keepData && result.data !== undefined))
      ? result
      : undefined;
  const reload = useCallback(() => setRevision((value) => value + 1), []);
  return { data: current?.data, error: current?.error, reload };
}
