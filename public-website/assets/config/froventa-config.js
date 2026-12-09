/* Local Froventa settings. Live configuration will be managed by the CMS. */
window.FROVENTA_CONFIG = {
  whatsappNumber: "",
  orderStatuses: [
    "Received",
    "Reviewed",
    "Payment Confirmed & Order Approved",
    "Processing",
    "Ready",
    "Dispatched / Picked Up",
  ],
  customerNotifications: {
    orderReceivedEmail: true,
    paymentConfirmedAndApprovedEmail: true,
    staffCustomerMessageAfterApproval: true,
  },
};
