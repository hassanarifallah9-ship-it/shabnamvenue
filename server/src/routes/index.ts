import { Router } from 'express';
import authRoutes from '../modules/auth/auth.routes';
import catalogRoutes from '../modules/catalog/catalog.routes';
import enquiryRoutes from '../modules/enquiries/enquiry.routes';
import contactRoutes from '../modules/contact/contact.routes';
import bookingRoutes from '../modules/bookings/booking.routes';
import customerRoutes from '../modules/customers/customer.routes';
import paymentRoutes from '../modules/payments/payment.routes';
import invoiceRoutes from '../modules/invoices/invoice.routes';
import dashboardRoutes from '../modules/dashboard/dashboard.routes';
import staffRoutes from '../modules/staff/staff.routes';

const router = Router();

router.get('/health', (_req, res) => {
  res.json({
    success: true,
    data: {
      status: 'ok',
      service: 'shabnam-venue-api',
      timestamp: new Date().toISOString(),
    },
  });
});

router.use('/auth', authRoutes);
router.use('/catalog', catalogRoutes);
router.use('/enquiries', enquiryRoutes);
router.use('/contact', contactRoutes);
router.use('/bookings', bookingRoutes);
router.use('/customers', customerRoutes);
router.use('/payments', paymentRoutes);
router.use('/invoices', invoiceRoutes);
router.use('/dashboard', dashboardRoutes);
router.use('/staff', staffRoutes);

export default router;
