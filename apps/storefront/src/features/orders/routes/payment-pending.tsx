'use client';

import {useEffect, useState} from 'react';
import {useRouter} from 'next/navigation';
import {Loader2} from 'lucide-react';
import {useTranslations} from 'next-intl';
import {Link} from '@/platform/i18n/navigation';
import {Button} from '@/components/ui/button';

/**
 * Terug van Mollie/Stripe, maar de webhook heeft de betaling nog niet in Vendure gezet.
 * Ververst de pagina een paar keer; daarna kan de klant terug naar afrekenen.
 */
export function PaymentPending({orderCode}: {orderCode: string}) {
    const t = useTranslations('OrderConfirmation');
    const router = useRouter();
    const [tries, setTries] = useState(0);
    const giveUp = tries >= 10;

    useEffect(() => {
        if (giveUp) return;
        const timer = setTimeout(() => {
            setTries(n => n + 1);
            router.refresh();
        }, 2000);
        return () => clearTimeout(timer);
    }, [tries, giveUp, router]);

    return (
        <div className="container mx-auto px-4 py-16 text-center max-w-xl" role="status">
            <h1 className="text-2xl font-bold mb-3">{giveUp ? t('paymentNotReceived') : t('paymentProcessing')}</h1>
            <p className="text-muted-foreground mb-6">
                {giveUp ? t('paymentNotReceivedHint') : t('paymentProcessingHint')} <span className="font-semibold">{orderCode}</span>
            </p>
            {giveUp ? (
                <Button nativeButton={false} render={<Link href="/checkout" />}>
                    {t('backToCheckout')}
                </Button>
            ) : (
                <Loader2 className="mx-auto h-8 w-8 animate-spin text-muted-foreground" />
            )}
        </div>
    );
}
