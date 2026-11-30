import { ReceiptDetailScreen } from '../../../../features/screens/ReceiptDetailScreen';

export default async function ReceiptDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ReceiptDetailScreen transactionId={decodeURIComponent(id)} />;
}
