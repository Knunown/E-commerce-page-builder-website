import { useEffect } from "react";
import { useRouter } from "next/router";

export default function CategoryProducts() {
  const router = useRouter();
  const { slug } = router.query;

  useEffect(() => {
    if (slug) {
      router.replace(`/products?category=${slug}`);
    }
  }, [slug]);

  return null;
}
