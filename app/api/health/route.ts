import { ok } from '@/lib/apiResponse';
import { isBiteshipConfigured } from '@/lib/biteshipClient';
import { isMidtransConfigured } from '@/lib/midtransClient';
import { getConfiguredStaticQris } from '@/lib/qrisConverter';
import { SUPABASE_URL } from '@/lib/supabaseClient';

export const dynamic = 'force-dynamic';

export async function GET() {
  return ok(
    {
      service: 'BeanVoyage RESTful API',
      version: '2.0.0',
      timestamp: new Date().toISOString(),
      integrations: {
        supabase_rest: { status: 'connected', endpoint: SUPABASE_URL },
        midtrans_sandbox: {
          configured: isMidtransConfigured(),
          mode: isMidtransConfigured() ? 'live_sandbox_key' : 'fallback_simulation',
          endpoint: 'https://api.sandbox.midtrans.com/v2',
        },
        dynamic_qris: {
          configured: Boolean(getConfiguredStaticQris()),
          mode: getConfiguredStaticQris() ? 'dana_bisnis_emvco_dynamic' : 'midtrans_sandbox_only',
        },
        biteship_sandbox: {
          configured: isBiteshipConfigured(),
          mode: isBiteshipConfigured() ? 'live_sandbox_key' : 'emsifa_and_matrix_fallback',
          endpoint: 'https://api.biteship.com/v1',
        },
      },
      endpoints: [
        { method: 'GET', path: '/api/health', domain: 'System', auth: false },
        { method: 'GET', path: '/api/products', domain: 'Product', auth: false },
        { method: 'GET', path: '/api/products/[id]', domain: 'Product', auth: false },
        { method: 'GET / POST', path: '/api/recommendations', domain: 'Product / CRM', auth: 'GET: Bearer JWT, POST: Public' },
        { method: 'GET / PUT', path: '/api/crm/profile', domain: 'E-CRM', auth: true },
        { method: 'POST', path: '/api/crm/smart-merge', domain: 'E-CRM', auth: true },
        { method: 'GET', path: '/api/crm/dashboard', domain: 'E-CRM', auth: true },
        { method: 'PATCH', path: '/api/crm/subscription', domain: 'E-CRM', auth: true },
        { method: 'POST', path: '/api/crm/reviews', domain: 'E-CRM', auth: true },
        { method: 'GET', path: '/api/payment/methods', domain: 'Payment Gateway', auth: false },
        { method: 'POST', path: '/api/checkout', domain: 'Payment Gateway', auth: true },
        { method: 'GET', path: '/api/payment/status/[orderId]', domain: 'Payment Gateway', auth: true },
        { method: 'POST', path: '/api/payment/webhook', domain: 'Payment Gateway', auth: 'Midtrans SHA-512' },
        { method: 'GET', path: '/api/logistics/regions', domain: 'Logistik', auth: false },
        { method: 'GET / POST', path: '/api/logistics/rates', domain: 'Logistik', auth: false },
        { method: 'GET', path: '/api/logistics/tracking/[waybill]', domain: 'Logistik', auth: true },
        { method: 'GET', path: '/api/logistics', domain: 'Logistik Admin', auth: 'Admin JWT' },
        { method: 'PATCH', path: '/api/logistics/[id]', domain: 'Logistik Admin', auth: 'Admin JWT' },
      ],
    },
    'BeanVoyage RESTful API aktif'
  );
}
