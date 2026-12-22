export function versionedContentCache<T>(load: () => Promise<T>) {
  let entry: { version: string; data: Promise<T> } | undefined;

  return async (version: string | null): Promise<T> => {
    if (version === null) return load();
    if (entry?.version === version) return entry.data;

    const next = { version, data: load() };
    entry = next;
    try {
      return await next.data;
    } catch (error) {
      if (entry === next) entry = undefined;
      throw error;
    }
  };
}
