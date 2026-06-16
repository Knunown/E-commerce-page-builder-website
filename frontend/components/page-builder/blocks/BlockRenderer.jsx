
import React from "react";
import LayoutBlock from "./LayoutBlock";
import HeroBlock from "./HeroBlock";
import TextBlock from "./TextBlock";
import ImageBlock from "./ImageBlock";
import ProductGridBlock from "./ProductGridBlock";
import ButtonBlock from "./ButtonBlock";
import LinkBlock from "./LinkBlock";
import VideoBlock from "./VideoBlock";
import BannerSliderBlock from "./BannerSliderBlock";
import ProductSliderBlock from "./ProductSliderBlock";

const BLOCK_MAP = {
  layout: LayoutBlock,
  hero: HeroBlock,
  text: TextBlock,
  image: ImageBlock,
  productGrid: ProductGridBlock,
  button: ButtonBlock,
  link: LinkBlock,
  video: VideoBlock,
  bannerSlider: BannerSliderBlock,
  productSlider: ProductSliderBlock
};

export default function BlockRenderer({ block, products = [] }) {
  if (!block || !block.type) return null;

  const Component = BLOCK_MAP[block.type];
  if (!Component) return null;

  return <Component block={block} props={block.props} products={products} />;
}

export { BLOCK_MAP };
