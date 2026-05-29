import { useEffect } from "react";
import { useRouter } from "next/router";

export default function SearchResults() {
  const router = useRouter();
  const { q } = router.query;

  useEffect(() => {
    if (q) {
      router.replace(`/products?q=${encodeURIComponent(q)}`);
    } else if (router.isReady) {
      router.replace("/products");
    }
  }, [q, router.isReady]);

  return null;
}
