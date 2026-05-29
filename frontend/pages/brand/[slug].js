import { useEffect } from "react";
import { useRouter } from "next/router";

export default function BrandProducts() {
  const router = useRouter();
  const { slug } = router.query;

  useEffect(() => {
    if (slug) {
      router.replace(`/products?brand=${slug}`);
    }
  }, [slug]);

  return null;
}
