'use client';

import {Elements, PaymentElement, useElements, useStripe} from '@stripe/react-stripe-js';
import {loadStripe} from '@stripe/stripe-js';
import {FormEvent, useState} from 'react';
import {Loader2} from 'lucide-react';
import {useLocale, useTranslations} from 'next-intl';
import {Button} from '@/components/ui/button';

// Publieke sleutel van Stripe (pk_...); de geheime sleutel staat in het Vendure-dashboard.
const stripePromise = loadStripe(process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY || '');

function StripeForm({orderCode}: {orderCode: string}) {
    const t = useTranslations('Checkout');
    const locale = useLocale();
    const stripe = useStripe();
    const elements = useElements();
    const [error, setError] = useState<string>();
    const [processing, setProcessing] = useState(false);

    const onSubmit = async (event: FormEvent) => {
        event.preventDefault();
        if (!stripe || !elements) return;
        setProcessing(true);
        setError(undefined);
        // Ook bij betalingen zonder redirect (kaart) sturen we de klant naar de bevestiging;
        // die pagina wacht tot de Stripe-webhook de betaling in Vendure heeft verwerkt.
        const result = await stripe.confirmPayment({
            elements,
            confirmParams: {return_url: `${window.location.origin}/${locale}/order-confirmation/${orderCode}`},
        });
        setError(result.error?.message ?? t('paymentFailed'));
        setProcessing(false);
    };

    return (
        <form onSubmit={onSubmit} className="space-y-4">
            <PaymentElement />
            {error && <p className="text-sm text-destructive" role="alert">{error}</p>}
            <Button type="submit" disabled={!stripe || processing} className="w-full" data-track="checkout-stripe-betalen">
                {processing && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                {t('payNow')}
            </Button>
        </form>
    );
}

export function StripePaymentForm({clientSecret, orderCode}: {clientSecret: string; orderCode: string}) {
    return (
        <Elements stripe={stripePromise} options={{clientSecret, appearance: {theme: 'stripe'}}}>
            <StripeForm orderCode={orderCode} />
        </Elements>
    );
}
