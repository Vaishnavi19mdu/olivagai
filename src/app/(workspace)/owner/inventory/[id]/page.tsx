import { ProductDetailScreen } from '../../../../../features/screens/ProductDetailScreen';

export default async function OwnerProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ProductDetailScreen productId={decodeURIComponent(id)} />;
}
