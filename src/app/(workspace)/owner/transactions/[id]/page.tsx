import { ReceiptDetailScreen } from '../../../../../features/screens/ReceiptDetailScreen';

export default async function OwnerReceiptDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ReceiptDetailScreen transactionId={decodeURIComponent(id)} />;
}
