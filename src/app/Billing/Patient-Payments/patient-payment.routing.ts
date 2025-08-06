import { PatientPaymentListingComponent } from "./patient-payment-listing/patient-payment-listing.component";
import { AddPatientPaymentComponent } from "./add-patient-payment/add-patient-payment.component";
import { OnlinePaymentLogsComponent } from "./online-payment-logs/online-payment-logs.component";

export const PaymentRoutes = [
    { path: 'patient-payments',component: PatientPaymentListingComponent,data:{title:'Payments'}},
    { path: 'patient-payment',component: AddPatientPaymentComponent,data:{title:'Payment'}},
    { path: 'online-payment-logs',component: OnlinePaymentLogsComponent,data:{title:'Online Payment Logs'}},

  ]