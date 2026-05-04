import { Container } from "@mui/material";
import { SubscriptionTable } from "@/components/subscriptions/SubscriptionTable";

export default function SubscriptionsPage() {
  return (
    <Container maxWidth="xl" sx={{ py: { xs: 3, md: 5 } }}>
      <SubscriptionTable />
    </Container>
  );
}