import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { fonts, spacing, useTheme, type AppTheme } from '@/shared/theme';
import { BottomSheet } from '@/shared/components/BottomSheet';
import { SheetHeader, SheetSection, SheetRow, sheetContent } from '@/shared/components/SheetParts';
import { GradientButton } from '@/shared/components/GradientButton';
import { PressableScale } from '@/shared/components/PressableScale';
import { Chip } from '@/features/appointments/components/BookingParts';
import { formatRupees } from '@/features/staff/format';
import { PAY_METHODS, type Bill, type PayMethod } from '../mock';

type Props = {
  bill: Bill | null;
  onClose: () => void;
  onConfirm: (bill: Bill, method: PayMethod) => void;
};

const initials = (name: string) => name.split(' ').map((w) => w[0]).join('').slice(0, 2);

// Checkout popup: service summary, payment method, collect the amount
export function CheckoutSheet({ bill, onClose, onConfirm }: Props) {
  const t = useTheme();
  const styles = useMemo(() => makeStyles(t), [t]);
  const [method, setMethod] = useState<PayMethod>('Cash');

  const last = useRef<Bill | null>(null);
  if (bill) last.current = bill;
  const shown = bill ?? last.current;

  useEffect(() => {
    if (bill) setMethod('Cash');
  }, [bill]);

  return (
    <BottomSheet visible={!!bill} onClose={onClose}>
      {shown && (
        <>
          <SheetHeader
            initials={initials(shown.customer)}
            badge="UNPAID"
            title={shown.customer}
            subtitle="CHECKOUT"
            onClose={onClose}
          />
          <ScrollView style={styles.scroll} showsVerticalScrollIndicator={false} contentContainerStyle={sheetContent}>
            <SheetSection title="SERVICE SUMMARY">
              <SheetRow label="Service" value={shown.service} />
              <SheetRow divider label="Employee" value={shown.staff} />
              <SheetRow divider label="Amount due" value={formatRupees(shown.amount)} />
            </SheetSection>

            <SheetSection title="PAYMENT METHOD">
              <View style={styles.chips}>
                {PAY_METHODS.map((m) => (
                  <Chip key={m} label={m} on={m === method} onPress={() => setMethod(m)} />
                ))}
              </View>
            </SheetSection>
          </ScrollView>

          <View style={styles.footer}>
            <GradientButton
              title={`Collect ${formatRupees(shown.amount)}`}
              onPress={() => {
                onConfirm(shown, method);
                onClose();
              }}
            />
            <PressableScale accessibilityRole="button" onPress={onClose} style={styles.outline}>
              <Text style={styles.outlineText}>Cancel</Text>
            </PressableScale>
          </View>
        </>
      )}
    </BottomSheet>
  );
}

const makeStyles = (t: AppTheme) =>
  StyleSheet.create({
    scroll: { flexShrink: 1 },
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    footer: { padding: spacing.md, paddingTop: spacing.sm, gap: 10, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: t.divider },
    outline: { height: 46, alignItems: 'center', justifyContent: 'center', borderRadius: 16, borderWidth: 1.5, borderColor: t.outline },
    outlineText: { fontFamily: fonts.sansBold, fontSize: 14, color: t.text },
  });
