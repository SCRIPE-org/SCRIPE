import { lazy, Suspense, type ComponentType, type ReactNode } from "react";

interface LazyOptions {
  /** All views run in the browser. Existing explicit client-only declarations are accepted. */
  ssr?: false;
  loading?: () => ReactNode;
}

export default function dynamic<P extends object>(
  load: () => Promise<ComponentType<P> | { default: ComponentType<P> }>,
  { loading: Loading }: LazyOptions = {},
): ComponentType<P> {
  const View = lazy(async () => {
    const module = await load();
    return "default" in module ? module : { default: module };
  });
  return function LazyView(props) {
    return (
      <Suspense fallback={Loading ? <Loading /> : null}>
        <View {...props} />
      </Suspense>
    );
  };
}
