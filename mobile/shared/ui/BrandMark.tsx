import BrandMarkAsset from '@/assets/brand/brand-mark.svg';

type BrandMarkProps = {
  size?: number;
};

export function BrandMark({ size = 48 }: BrandMarkProps) {
  return <BrandMarkAsset accessible={false} height={size} width={size} />;
}
