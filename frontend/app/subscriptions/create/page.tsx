import { Box } from "@mui/material";
import { SubscriptionForm } from "@/components/subscriptions/SubscriptionForm";

export default function CreateSubscriptionPage() {
  return (
    <Box sx={{ maxWidth: 1200, mx: "auto", px: { xs: 2, md: 4 }, py: { xs: 3, md: 5 } }}>
      <SubscriptionForm />
    </Box>
  );
}